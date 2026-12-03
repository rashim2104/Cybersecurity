"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { challenge, MAX_EXITS } from "@/lib/challenges";
import { closedReason, contest } from "@/lib/contest";
import { sql } from "@/lib/db";
import { checkFlag } from "@/lib/flags";
import { ask, clean, MAX_MESSAGES } from "@/lib/level5";
import { hashPassword, verifyPassword } from "@/lib/password";
import { cleanEmail, cleanMembers, cleanName, MAX_TEAM, newMemoryKey } from "@/lib/players";
import { endSession, getTeam, requireTeam, startSession } from "@/lib/session";

export type FormState = { error?: string; values?: Record<string, string> };

const teamName = (form: FormData) => String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
const pgCode = (e: unknown) => (e as { code?: string; constraint_name?: string }) ?? {};

/** ONE person registers the whole team: their name + email, the team name + password, and their teammates' names. */
export async function registerTeam(_prev: FormState, form: FormData): Promise<FormState> {
  if (await getTeam()) redirect("/challenges");
  const name = teamName(form);
  const password = String(form.get("password") ?? "");
  const person = cleanName(form.get("person"));
  const email = cleanEmail(form.get("email"));
  const rawMembers = form.getAll("member");
  const values = {
    name, person: String(form.get("person") ?? ""), email: String(form.get("email") ?? ""),
    members: rawMembers.map(String).join("\n"),
  };
  if (!person) return { error: "Type your name (2–60 characters).", values };
  if (!email) return { error: "Type a valid email address.", values };
  if (name.length < 2 || name.length > 32) return { error: "Team name must be 2–32 characters.", values };
  if (password.length < 6 || password.length > 72) return { error: "Password must be 6–72 characters.", values };
  const members = cleanMembers(rawMembers, person);
  if (!members) return { error: "Each teammate's name must be 2–60 characters.", values };
  if (members.length > MAX_TEAM - 1) return { error: `A team has at most ${MAX_TEAM} people.`, values };
  const hash = await hashPassword(password);

  let teamId: string;
  try {
    const res = await sql.begin(async (tx) => {
      const [mail] = await tx`select 1 from players where lower(email) = ${email}`;
      if (mail) return { error: "That email already registered a team. If it's yours, log in instead." };
      const [taken] = await tx`select 1 from teams where lower(name) = lower(${name})`;
      if (taken) return { error: "That team name is taken. If it's yours, log in instead." };
      const [team] = await tx<{ id: string }[]>`
        insert into teams (name, password_hash, memory_key) values (${name}, ${hash}, ${newMemoryKey()}) returning id`;
      await tx`insert into players (team_id, name, email, captain) values (${team.id}, ${person}, ${email}, true)`;
      for (const m of members) await tx`insert into players (team_id, name, created_at) values (${team.id}, ${m}, clock_timestamp())`;
      return { team: team.id };
    });
    if ("error" in res) return { error: res.error, values };
    teamId = res.team;
  } catch (e) {
    const { code, constraint_name } = pgCode(e);
    if (code !== "23505") throw e;
    return { error: constraint_name?.includes("email") ? "That email already registered a team." : "That team name is taken.", values };
  }
  await startSession(teamId);
  redirect("/challenges");
}

/** Fix the team list from the board (typos, a late teammate). Allowed until the contest is stopped. */
export async function addMember(_prev: FormState, form: FormData): Promise<FormState> {
  const team = await requireTeam();
  if ((await contest()).end) return { error: "The contest is over: names are final." };
  const name = cleanName(form.get("member"));
  if (!name) return { error: "A name must be 2–60 characters." };
  const res = await sql`
    insert into players (team_id, name)
    select ${team.id}, ${name}
    where (select count(*) from players where team_id = ${team.id}) < ${MAX_TEAM}
      and not exists (select 1 from players where team_id = ${team.id} and lower(name) = lower(${name}))
    returning id`;
  if (!res.length) return { error: `Already in the team, or the team is full (${MAX_TEAM}).` };
  revalidatePath("/challenges");
  return {};
}

export async function removeMember(playerId: string) {
  const team = await requireTeam();
  if ((await contest()).end) return;
  await sql`delete from players where id::text = ${playerId} and team_id = ${team.id} and not captain`;
  revalidatePath("/challenges");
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
