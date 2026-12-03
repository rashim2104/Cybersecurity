"use client";

import { useActionState } from "react";
import { unlockCloseFriends } from "./actions";
import { PostCard } from "./post";

export function CloseFriends({ handle }: { handle: string }) {
  const [state, action, pending] = useActionState(unlockCloseFriends, {});
  if (state.posts) {
    return (
      <section className="rounded-xl border border-emerald-300 bg-emerald-50 px-4">
        <p className="pt-4 text-xs font-semibold text-emerald-700">🟢 Close friends</p>
        {state.posts.map((p) => <PostCard key={p.id} post={p} handle={handle} />)}
      </section>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <label htmlFor="cf" className="text-sm font-semibold text-zinc-900">🔒 Close friends only</label>
      <div className="flex gap-2">
        <input id="cf" name="password" required autoComplete="off" className="flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500" />
        <button disabled={pending} className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {pending ? "…" : "Unlock"}
        </button>
      </div>
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
