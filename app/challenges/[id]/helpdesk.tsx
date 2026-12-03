"use client";

import { useState, useTransition } from "react";
import { chatHelpdesk } from "@/app/actions";
import type { Turn } from "@/lib/level5";

export function Helpdesk() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  function send(form: FormData) {
    const text = String(form.get("msg") ?? "").trim();
    if (!text) return;
    const next = [...turns, { role: "user" as const, text }].slice(-20);
    setTurns(next);
    setError(undefined);
    start(async () => {
      const res = await chatHelpdesk(next);
      if (res.reply) setTurns([...next, { role: "model", text: res.reply }]);
      else setError(res.error);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-base text-muted">Kestrel Labs IT Helpdesk · Kiran 🤖</p>
      <div className="flex max-h-96 min-h-40 flex-col gap-2 overflow-y-auto border-4 border-line bg-well p-3 font-mono text-base" aria-live="polite">
        {!turns.length && <p className="text-muted">Hi! I&apos;m Kiran. How can I help?</p>}
        {turns.map((t, i) => (
          <p key={i} className={`max-w-[85%] px-3 py-2 whitespace-pre-wrap break-words ${t.role === "user" ? "self-end bg-grape/15 border border-grape/40" : "self-start bg-panel"}`}>
            {t.text}
          </p>
        ))}
        {pending && <p className="self-start text-muted">Kiran is typing…</p>}
      </div>
      {error && <p role="alert" className="text-rose">{error}</p>}
      <form action={send} className="flex flex-wrap gap-3">
        <input name="msg" required maxLength={600} autoComplete="off" placeholder="Message the helpdesk" aria-label="Message the helpdesk" className="px-input flex-1" />
        <button disabled={pending} className="px-btn">Send</button>
      </form>
    </div>
  );
}
