import { randomBytes, randomInt } from "node:crypto";
import { cookies, headers } from "next/headers";
import { sql } from "./db";

export const MAX_TEAM = 6;
const PLAYER_COOKIE = "player";
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L

export type Player = { id: string; team_id: string; name: string; email: string; captain: boolean; memory_key: string };

export const newJoinCode = () => Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join("");
export const newMemoryKey = () => randomBytes(18).toString("base64url");
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);

export function cleanName(raw: unknown) {
  const name = String(raw ?? "").trim().replace(/\s+/g, " ");
  return name.length >= 2 && name.length <= 60 ? name : null;
}

export function cleanEmail(raw: unknown) {
  const email = String(raw ?? "").trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export async function setPlayerCookie(memoryKey: string) {
  (await cookies()).set(PLAYER_COOKIE, memoryKey, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 60,
  });
}

/** The person using this phone, if they registered or joined on it. */
export async function currentPlayer() {
  const key = (await cookies()).get(PLAYER_COOKIE)?.value;
  return key ? playerByKey(key) : null;
}

export async function playerByKey(key: string) {
  if (!/^[\w-]{10,40}$/.test(key)) return null;
  const [p] = await sql<Player[]>`select id, team_id, name, email, captain, memory_key from players where memory_key = ${key}`;
  return p ?? null;
}

export async function roster(teamId: string) {
  return sql<Pick<Player, "name" | "captain" | "memory_key">[]>`
    select name, captain, memory_key from players where team_id = ${teamId} order by captain desc, created_at`;
}

export async function teamByCode(code: string) {
  const [t] = await sql<{ id: string; name: string; join_code: string; members: number }[]>`
    select t.id, t.name, t.join_code, (select count(*)::int from players p where p.team_id = t.id) as members
    from teams t where t.join_code = ${cleanCode(code)}`;
  return t ?? null;
}

/** The team's join code, creating one for teams that registered before codes existed. */
export async function joinCode(teamId: string) {
  for (let i = 0; i < 5; i++) {
    const [t] = await sql<{ join_code: string | null }[]>`select join_code from teams where id = ${teamId}`;
    if (t?.join_code) return t.join_code;
    // a clash with another team's code fails the unique index; just try a new code
    await sql`update teams set join_code = ${newJoinCode()} where id = ${teamId} and join_code is null`.catch(() => {});
  }
  throw new Error("Could not create a team code.");
}

/** Public base URL for QR codes: PUBLIC_URL if set, else the host this request came in on. */
export async function baseUrl() {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
