"use server";

import { redirect } from "next/navigation";
import { challenge, MAX_EXITS } from "@/lib/challenges";
import { closedReason } from "@/lib/contest";
import { sql } from "@/lib/db";
import { checkFlag } from "@/lib/flags";
import { ask, clean, MAX_MESSAGES } from "@/lib/level5";
import { hashPassword, verifyPassword } from "@/lib/password";
import { cleanEmail, cleanName, MAX_TEAM, newJoinCode, newMemoryKey, setPlayerCookie, teamByCode } from "@/lib/players";
import { endSession, getTeam, requireTeam, startSession } from "@/lib/session";

export type FormState = { error?: string; values?: Record<string, string> };

const teamName = (form: FormData) => String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
const pgCode = (e: unknown) => (e as { code?: string; constraint_name?: string }) ?? {};

/** The captain: their name + email, the team name and the team password. Plays on this phone. */
export async function registerTeam(_prev: FormState, form: FormData): Promise<FormState> {
  if (await getTeam()) redirect("/challenges");
  const name = teamName(form);
  const password = String(form.get("password") ?? "");
  const person = cleanName(form.get("person"));
  const email = cleanEmail(form.get("email"));
  const values = { name, person: String(form.get("person") ?? ""), email: String(form.get("email") ?? "") };
  if (!person) return { error: "Type your name (2–60 characters).", values };
  if (!email) return { error: "Type a valid email address.", values };
  if (name.length < 2 || name.length > 32) return { error: "Team name must be 2–32 characters.", values };
  if (password.length < 6 || password.length > 72) return { error: "Password must be 6–72 characters.", values };
  const hash = await hashPassword(password);

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await sql.begin(async (tx) => {
        const [mail] = await tx`select 1 from players where lower(email) = ${email}`;
        if (mail) return { error: "That email is already registered. Each person registers once: ask your captain for the team code to join." };
        const [taken] = await tx`select 1 from teams where lower(name) = lower(${name})`;
        if (taken) return { error: "That team name is taken. If it's yours, log in instead, or join it with the team code." };
        const [team] = await tx<{ id: string }[]>`
          insert into teams (name, password_hash, join_code) values (${name}, ${hash}, ${newJoinCode()}) returning id`;
        const key = newMemoryKey();
        await tx`insert into players (team_id, name, email, captain, memory_key) values (${team.id}, ${person}, ${email}, true, ${key})`;
        return { team: team.id, key };
      });
      if ("error" in res) return { error: res.error, values };
      await startSession(res.team);
      await setPlayerCookie(res.key);
      break;
    } catch (e) {
      const { code, constraint_name } = pgCode(e);
      if (code !== "23505") throw e;
      if (constraint_name?.includes("join_code")) continue; // code clash: draw a new code
      if (constraint_name?.includes("email")) return { error: "That email is already registered.", values };
      return { error: "That team name is taken. If it's yours, log in instead.", values };
    }
  }
  redirect("/challenges?welcome=1");
}

/** A teammate scans the team QR (or types the code) and adds their name + email. Does not touch the team's playing phone. */
export async function joinTeam(code: string, _prev: FormState, form: FormData): Promise<FormState> {
  const person = cleanName(form.get("person"));
  const email = cleanEmail(form.get("email"));
  const values = { person: String(form.get("person") ?? ""), email: String(form.get("email") ?? "") };
  if (!person) return { error: "Type your name (2–60 characters).", values };
  if (!email) return { error: "Type a valid email address.", values };
  const team = await teamByCode(code);
  if (!team) return { error: "No team has that code. Check it on your captain's phone.", values };

  const [existing] = await sql<{ team_id: string; memory_key: string }[]>`select team_id, memory_key from players where lower(email) = ${email}`;
  if (existing && existing.team_id !== team.id) return { error: "That email is already registered in another team.", values };
  let key = existing?.memory_key;
  if (!key) {
    if (team.members >= MAX_TEAM) return { error: `This team is full (${MAX_TEAM} players).`, values };
    key = newMemoryKey();
    try {
      await sql`insert into players (team_id, name, email, memory_key) values (${team.id}, ${person}, ${email}, ${key})`;
    } catch (e) {
      if (pgCode(e).code === "23505") return { error: "That email is already registered.", values };
      throw e;
    }
  }
  await setPlayerCookie(key);
  redirect(`/m/${key}?joined=1`);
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
