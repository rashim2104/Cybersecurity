import { sql } from "@/lib/db";

export async function contest() {
  const [row] = await sql<{ started_at: Date | null; ended_at: Date | null; seconds: number }[]>`
    select started_at, ended_at, coalesce(extract(epoch from coalesce(ended_at, now()) - started_at), 0)::int as seconds
    from contest where id = 1`;
  return { start: row?.started_at ?? null, end: row?.ended_at ?? null, seconds: row?.seconds ?? 0 };
}

export async function closedReason() {
  const { start, end } = await contest();
  if (!start) return "The contest has not started yet.";
  return end ? "The contest has been stopped." : null;
}

export const ist = (d: Date) =>
  d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });

export const isAdmin = (authorization: string | null) => {
  const password = process.env.ADMIN_PASSWORD;
  const [scheme, encoded] = authorization?.split(" ") ?? [];
  return Boolean(password && scheme === "Basic" && encoded && atob(encoded) === `admin:${password}`);
};
