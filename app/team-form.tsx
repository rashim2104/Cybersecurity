"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginTeam, registerTeam } from "@/app/actions";

export function TeamForm({ mode }: { mode: "register" | "login" }) {
  const [state, action, pending] = useActionState(mode === "register" ? registerTeam : loginTeam, {});
  const register = mode === "register";
  return (
    <form action={action} className="px-panel flex flex-col gap-5 p-4 sm:p-6">
      <label className="flex flex-col gap-1 text-muted">
        Team name
        <input name="name" required minLength={2} maxLength={32} autoComplete="username" className="px-input" />
      </label>
      <label className="flex flex-col gap-1 text-muted">
        Password
        <input
          name="password"
          type="password"
          required
          minLength={register ? 6 : 1}
          maxLength={72}
          autoComplete={register ? "new-password" : "current-password"}
          className="px-input"
        />
      </label>
      {state.error && <p role="alert" className="text-rose">{state.error}</p>}
      <button disabled={pending} className="px-btn">
        {pending ? "Wait…" : register ? "Register" : "Log in"}
      </button>
      <p className="text-base text-muted">
        Only one device per team can be logged in. Logging in on another device signs out the first one.{" "}
        {register ? (
          <>Already registered? <Link href="/login" className="px-link">Log in</Link></>
        ) : (
          <>New team? <Link href="/register" className="px-link">Register</Link></>
        )}
      </p>
    </form>
  );
}
