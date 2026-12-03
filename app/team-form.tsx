"use client";

import Link from "next/link";
import { useActionState } from "react";
import { joinTeam, loginTeam, registerTeam } from "@/app/actions";

export function TeamForm({ mode }: { mode: "register" | "login" }) {
  const [state, action, pending] = useActionState(mode === "register" ? registerTeam : loginTeam, {});
  const register = mode === "register";
  const v = state.values ?? {};
  return (
    <form action={action} className="px-panel flex flex-col gap-5 p-4 sm:p-6">
      {register && (
        <>
          <label className="flex flex-col gap-1 text-muted">
            Your name
            <input name="person" required minLength={2} maxLength={60} autoComplete="name" defaultValue={v.person} className="px-input" />
          </label>
          <label className="flex flex-col gap-1 text-muted">
            Your email
            <input name="email" type="email" required maxLength={254} autoComplete="email" inputMode="email" defaultValue={v.email} className="px-input" />
          </label>
        </>
      )}
      <label className="flex flex-col gap-1 text-muted">
        Team name
        <input name="name" required minLength={2} maxLength={32} autoComplete={register ? "organization" : "username"} defaultValue={v.name} className="px-input" />
      </label>
      <label className="flex flex-col gap-1 text-muted">
        {register ? "Team password" : "Password"}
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
        {pending ? "Wait…" : register ? "Create team" : "Log in"}
      </button>
      <p className="text-base text-muted">
        {register
          ? "You become the captain: your team plays on this phone. Next you get a team QR code for your teammates to scan. "
          : ""}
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

export function JoinForm({ code, team }: { code: string; team: string }) {
  const [state, action, pending] = useActionState(joinTeam.bind(null, code), {});
  const v = state.values ?? {};
  return (
    <form action={action} className="px-panel flex flex-col gap-5 p-4 sm:p-6">
      <p>
        Joining team <b className="px-title text-grape">{team}</b>
      </p>
      <label className="flex flex-col gap-1 text-muted">
        Your name
        <input name="person" required minLength={2} maxLength={60} autoComplete="name" defaultValue={v.person} className="px-input" />
      </label>
      <label className="flex flex-col gap-1 text-muted">
        Your email
        <input name="email" type="email" required maxLength={254} autoComplete="email" inputMode="email" defaultValue={v.email} className="px-input" />
      </label>
      {state.error && <p role="alert" className="text-rose">{state.error}</p>}
      <button disabled={pending} className="px-btn">{pending ? "Wait…" : "Join team"}</button>
      <p className="text-base text-muted">
        Your team plays on your captain&apos;s phone, so stay next to them and solve together. Your name goes on your own
        memories and certificate after the contest.
      </p>
    </form>
  );
}
