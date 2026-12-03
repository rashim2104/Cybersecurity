import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "./db";

const COOKIE = "team";

export type Team = { id: string; name: string };

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET missing or shorter than 32 chars");
  return s;
}

const sign = (value: string) => createHmac("sha256", secret()).update(value).digest("base64url");

export const encode = (sessionId: string) => `${sessionId}.${sign(sessionId)}`;

export function decode(raw: string | undefined) {
  const [id, sig] = raw?.split(".") ?? [];
  if (!id || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

export async function getTeam(): Promise<Team | null> {
  const sid = decode((await cookies()).get(COOKIE)?.value);
  if (!sid) return null;
  const [team] = await sql<Team[]>`select id, name from teams where session_id = ${sid} and not blocked`;
  return team ?? null;
}

export async function requireTeam() {
  const team = await getTeam();
  if (!team) redirect("/login");
  return team;
}

export async function solvedIds(teamId: string) {
  const rows = await sql<{ level: number }[]>`select level from events where team_id = ${teamId} and kind = 'solve'`;
  return new Set(rows.map((r) => r.level));
}

export async function startSession(teamId: string) {
  const sid = randomUUID();
  await sql`update teams set session_id = ${sid} where id = ${teamId}`;
  (await cookies()).set(COOKIE, encode(sid), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function endSession() {
  const team = await getTeam();
  if (team) await sql`update teams set session_id = null where id = ${team.id}`;
  (await cookies()).delete(COOKIE);
}
