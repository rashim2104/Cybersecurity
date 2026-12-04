"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/contest";
import { sql } from "@/lib/db";
import { hashPassword } from "@/lib/password";

async function requireAdmin() {
  if (!isAdmin((await headers()).get("authorization"))) throw new Error("Admin only.");
}

export async function startContest() {
  await requireAdmin();
  await sql`update contest set started_at = coalesce(started_at, now()), ended_at = null where id = 1`;
  redirect("/bubblebee");
}

export async function stopContest() {
  await requireAdmin();
  await sql`update contest set ended_at = now() where id = 1 and started_at is not null and ended_at is null`;
  redirect("/bubblebee");
}

export async function resetContest() {
  await requireAdmin();
  await sql`update contest set started_at = null, ended_at = null where id = 1`;
  redirect("/bubblebee");
}

export async function setBlocked(teamId: string, blocked: boolean) {
  await requireAdmin();
  await sql`update teams set blocked = ${blocked}, session_id = null, unblocked_at = case when ${blocked} then unblocked_at else now() end where id = ${teamId}`;
  redirect("/bubblebee");
}

export async function deleteTeam(teamId: string) {
  await requireAdmin();
  await sql`delete from teams where id = ${teamId}`;
  redirect("/bubblebee");
}

export async function resetPassword(teamId: string, _prev: { error?: string; done?: boolean }, form: FormData): Promise<{ error?: string; done?: boolean }> {
  await requireAdmin();
  const password = String(form.get("password") ?? "");
  if (password.length < 6 || password.length > 72) return { error: "Password must be 6–72 characters." };
  const rows = await sql`update teams set password_hash = ${await hashPassword(password)}, session_id = null where id::text = ${teamId} returning id`;
  return rows.length ? { done: true } : { error: "Team not found." };
}
