"use client";

import { useActionState } from "react";
import { resetPassword } from "../../actions";

export function ResetForm({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState(resetPassword.bind(null, id), {});
  return (
    <form action={action} className="px-panel flex flex-col gap-5 p-4 sm:p-6">
      <p>Team: <b>{name}</b></p>
      <label className="flex flex-col gap-1 text-muted">
        New password
        <input name="password" required minLength={6} maxLength={72} autoComplete="off" autoCapitalize="none" spellCheck={false} className="px-input" />
      </label>
      <p className="text-base text-muted">This signs the team out. Score, solves and block status stay the same.</p>
      {state.error && <p role="alert" className="text-rose">{state.error}</p>}
      {state.done && <p role="status" className="text-leaf">Password changed. Give the team the new password.</p>}
      <button disabled={pending} className="px-btn">{pending ? "Wait…" : "Reset password"}</button>
    </form>
  );
}
