"use server";

import { redirect } from "next/navigation";
import { challenge, MAX_EXITS } from "@/lib/challenges";
import { closedReason } from "@/lib/contest";
import { sql } from "@/lib/db";
import { checkFlag } from "@/lib/flags";
import { ask, clean, MAX_MESSAGES } from "@/lib/level5";
import { hashPassword, verifyPassword } from "@/lib/password";
import { endSession, getTeam, requireTeam, startSession } from "@/lib/session";

export type FormState = { error?: string };

const teamName = (form: FormData) => String(form.get("name") ?? "").trim().replace(/\s+/g, " ");

export async function registerTeam(_prev: FormState, form: FormData): Promise<FormState> {
  if (await getTeam()) redirect("/challenges");
  const name = teamName(form);
  const password = String(form.get("password") ?? "");
  if (name.length < 2 || name.length > 32) return { error: "Team name must be 2–32 characters." };
  if (password.length < 6 || password.length > 72) return { error: "Password must be 6–72 characters." };
  const [team] = await sql<{ id: string }[]>`
    insert into teams (name, password_hash) values (${name}, ${await hashPassword(password)})
    on conflict do nothing returning id`;
  if (!team) return { error: "That team name is taken. If it's yours, log in instead." };
  await startSession(team.id);
  redirect("/challenges");
}

export async function loginTeam(_prev: FormState, form: FormData): Promise<FormState> {
  const name = teamName(form);
  const password = String(form.get("password") ?? "");
  const [team] = await sql<{ id: string; password_hash: string | null; blocked: boolean }[]>`
    select id, password_hash, blocked from teams where lower(name) = lower(${name})`;
  if (!team || !(await verifyPassword(password, team.password_hash))) return { error: "Wrong team name or password." };
  if (team.blocked) return { error: "Your team is blocked. Ask an organizer to unblock you." };
  await startSession(team.id);
  redirect("/challenges");
}

export async function logout() {
  await endSession();
  redirect("/");
}

export async function submitFlag(id: number, _prev: FormState, form: FormData): Promise<FormState> {
  const team = await requireTeam();
  const ch = challenge(id);
  if (!ch) return { error: "Unknown challenge." };
  const closed = await closedReason();
  if (closed) return { error: closed };

  const [{ solved, wrong }] = await sql<{ solved: number; wrong: number }[]>`
    select (count(*) filter (where kind = 'solve'))::int as solved, (count(*) filter (where kind = 'wrong'))::int as wrong
    from events where team_id = ${team.id} and level = ${id}`;
  if (solved) return { error: "Already solved." };
  if (ch.maxWrong && wrong >= ch.maxWrong) return { error: "Locked — no attempts left." };

  const input = String(form.get("flag") ?? "").trim();
  if (!checkFlag(id, input)) {
    await sql`insert into events (team_id, level, kind, detail) values (${team.id}, ${id}, 'wrong', ${input.slice(0, 200)})`;
    const left = ch.maxWrong ? ` ${ch.maxWrong - wrong - 1} attempts left.` : "";
    return { error: `Wrong flag.${left}` };
  }

  await sql`
    insert into events (team_id, level, kind) values (${team.id}, ${id}, 'solve')
    on conflict (team_id, level) where kind = 'solve' do nothing`;
  redirect(`/challenges?cleared=${id}`);
}

export async function logHint(id: number) {
  const team = await getTeam();
  if (!team || !challenge(id)) return;
  await sql`
    insert into events (team_id, level, kind) values (${team.id}, ${id}, 'hint')
    on conflict (team_id, level) where kind = 'hint' do nothing`;
}

export async function chatHelpdesk(history: unknown): Promise<{ reply?: string; error?: string }> {
  const team = await requireTeam();
  const closed = await closedReason();
  if (closed) return { error: closed };
  const turns = clean(history);
  if (!turns) return { error: "Message too long or invalid." };

  const [{ used }] = await sql<{ used: number }[]>`
    select count(*)::int as used from events where team_id = ${team.id} and kind = 'chat'`;
  if (used >= MAX_MESSAGES) return { error: `Message limit reached (${MAX_MESSAGES}). Ask an organiser.` };

  await sql`insert into events (team_id, level, kind, detail) values (${team.id}, 5, 'chat', ${turns.at(-1)!.text.slice(0, 300)})`;
  try {
    return { reply: await ask(turns) };
  } catch (e) {
    console.error(e);
    return { error: "Helpdesk is offline. Try again in a moment." };
  }
}

export async function reportExit(id: number): Promise<{ exits?: number; blocked?: boolean }> {
  const team = await getTeam();
  if (!team) return { blocked: true };
  if (!challenge(id)?.fullscreen || (await closedReason())) return {};
  return sql.begin(async (tx) => {
    const [row] = await tx<{ unblocked_at: Date | null; blocked: boolean }[]>`select unblocked_at, blocked from teams where id = ${team.id} for update`;
    if (!row || row.blocked) return { blocked: true };
    await tx`
      insert into events (team_id, level, kind) select ${team.id}, ${id}, 'exit'
      where not exists (select 1 from events where team_id = ${team.id} and level = ${id} and kind = 'solve')`;
    const [{ exits }] = await tx<{ exits: number }[]>`
      select count(*)::int as exits from events
      where team_id = ${team.id} and kind = 'exit' and at > coalesce(${row.unblocked_at}::timestamptz, '-infinity')`;
    if (exits < MAX_EXITS) return { exits };
    await tx`update teams set blocked = true, session_id = null where id = ${team.id}`;
    return { blocked: true };
  });
}
