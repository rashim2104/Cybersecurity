import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { sql } from "./db";

/** The registrant + up to 5 teammates. */
export const MAX_TEAM = 6;

export type Player = { id: string; name: string; captain: boolean };

export const newMemoryKey = () => randomBytes(16).toString("hex");

export function cleanName(raw: unknown) {
  const name = String(raw ?? "").trim().replace(/\s+/g, " ");
  return name.length >= 2 && name.length <= 60 ? name : null;
}

export function cleanEmail(raw: unknown) {
  const email = String(raw ?? "").trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

/** Teammate names from the form: blanks dropped, duplicates (any case) dropped. Null if one is invalid. */
export function cleanMembers(raw: unknown[], captain: string) {
  const seen = new Set([captain.toLowerCase()]);
  const out: string[] = [];
  for (const r of raw) {
    if (!String(r ?? "").trim()) continue;
    const n = cleanName(r);
    if (!n) return null;
    if (!seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); out.push(n); }
  }
  return out;
}

export async function roster(teamId: string) {
  return sql<Player[]>`select id, name, captain from players where team_id = ${teamId} order by captain desc, created_at, name`;
}

/** The key in the team's memories QR, created for teams that registered before keys existed. */
export async function memoryKey(teamId: string) {
  const [t] = await sql<{ memory_key: string }[]>`
    update teams set memory_key = coalesce(memory_key, ${newMemoryKey()}) where id = ${teamId} returning memory_key`;
  return t.memory_key;
}

export async function teamByMemoryKey(key: string) {
  if (!/^[a-f0-9]{32}$/.test(key)) return null;
  const [t] = await sql<{ id: string; name: string }[]>`select id, name from teams where memory_key = ${key}`;
  return t ?? null;
}

/** Public base URL for QR codes: PUBLIC_URL if set, else the host this request came in on. */
export async function baseUrl() {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
