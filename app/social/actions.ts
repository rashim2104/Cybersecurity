"use server";

import { CF_PASSWORD, closeFriends, type Post } from "@/lib/level4";
import { requireTeam } from "@/lib/session";

export type UnlockState = { error?: string; posts?: Post[] };

export async function unlockCloseFriends(_prev: UnlockState, form: FormData): Promise<UnlockState> {
  await requireTeam();
  const input = String(form.get("password") ?? "").trim().toUpperCase();
  return input === CF_PASSWORD ? { posts: closeFriends() } : { error: "Wrong password. You're not on the list 🙂" };
}
