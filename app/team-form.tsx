"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { addMember, loginTeam, registerTeam } from "@/app/actions";

const MAX_MATES = 5;

export function TeamForm({ mode }: { mode: "register" | "login" }) {
  const [state, action, pending] = useActionState(mode === "register" ? registerTeam : loginTeam, {});
  const register = mode === "register";
  const v = state.values ?? {};
  return (
    <form action={action} className="px-panel flex flex-col gap-5 p-4 sm:p-6">
      {register && (
        <>
          <p className="px-kicker">{"// 01 · you"}</p>
          <label className="flex flex-col gap-1 text-muted">
            Your name
            <input name="person" required minLength={2} maxLength={60} autoComplete="name" defaultValue={v.person} className="px-input" />
          </label>
          <label className="flex flex-col gap-1 text-muted">
            Your email
            <input name="email" type="email" required maxLength={254} autoComplete="email" inputMode="email" defaultValue={v.email} className="px-input" />
          </label>
          <p className="px-kicker">{"// 02 · team"}</p>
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
      {register && <Teammates key={v.members} initial={v.members?.split("\n") ?? []} />}
      {state.error && <p role="alert" className="px-error">{state.error}</p>}
      <button disabled={pending} className="px-btn">
        {pending ? "Encrypting…" : register ? "Register team" : "Log in"}
      </button>
      <p className="text-base text-muted">
        {register && "Only ONE person per team registers. Your team plays on this phone. "}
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

function Teammates({ initial }: { initial: string[] }) {
  const [rows, setRows] = useState(() => {
    const filled = initial.filter((x) => x.trim());
    return filled.length >= 3 ? filled : [...filled, ...Array(3 - filled.length).fill("")];
  });
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="px-kicker mb-2">{"// 03 · teammates (names only)"}</legend>
      {rows.map((m, i) => (
        <input
          key={i}
          name="member"
          maxLength={60}
          autoComplete="off"
          aria-label={`Teammate ${i + 1}`}
          placeholder={`Teammate ${i + 1}`}
          defaultValue={m}
          className="px-input"
        />
      ))}
      {rows.length < MAX_MATES && (
        <button type="button" className="px-link w-fit text-base" onClick={() => setRows([...rows, ""])}>
          + Add another teammate
        </button>
      )}
      <span className="text-sm text-muted">
        Teammates don&apos;t register. After the contest, everyone scans your team&apos;s memories QR, picks their name and
        downloads their own certificate and LinkedIn post.
      </span>
    </fieldset>
  );
}

/** On the board: add a teammate the registrant forgot, or fix a typo (remove + add). */
export function AddMember() {
  const [state, action, pending] = useActionState(addMember, {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input name="member" required minLength={2} maxLength={60} placeholder="Add a teammate's name" aria-label="Teammate name" autoComplete="off" className="px-input w-full flex-1" />
        <button disabled={pending} className="px-btn">Add</button>
      </div>
      {state.error && <p role="alert" className="px-error">{state.error}</p>}
    </form>
  );
}
