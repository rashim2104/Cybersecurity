"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "@/app/copy-button";
import { Hint } from "@/app/challenges/[id]/hint";

// Practice only: nothing here is saved, scored or counted against a team.
export function DemoLevel({ flag, secret, max }: { flag: string; secret: string; max: number }) {
  const [result, setResult] = useState<"idle" | "wrong" | "solved">("idle");
  const [tries, setTries] = useState(0);
  const [exits, setExits] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setExits((n) => Math.min(n + 1, max));
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [max]);

  function submit(form: FormData) {
    setTries((n) => n + 1);
    setResult(String(form.get("flag") ?? "").trim().toLowerCase() === flag ? "solved" : "wrong");
  }

  return (
    <>
      <section className="px-panel flex flex-col gap-4 p-4 sm:p-6">
        <p className="bg-well p-3 font-mono text-base break-all">{secret}</p>
        <CopyButton text={secret} label="Copy message" />
        <p className="text-base text-muted">Copy and paste are off on level pages. Levels with long text have a Copy button like this one.</p>
      </section>

      {result === "solved" ? (
        <p role="status" className="px-pop flex flex-wrap items-center gap-4 border-4 border-ink bg-[#ffdf85] p-4 text-ink shadow-[6px_6px_0_#d5cbee]">
          <span className="px-title text-lg">Level clear!</span> The flag was {flag}
        </p>
      ) : (
        <form action={submit} className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-3">
            <input
              key={tries}
              name="flag"
              required
              autoComplete="off"
              placeholder="hexa{...}"
              aria-label="Flag"
              className={`px-input flex-1 ${result === "wrong" ? "px-shake border-rose" : ""}`}
            />
            <button className="px-btn">Submit</button>
          </div>
          {result === "wrong" && <p role="alert" className="text-rose">Wrong flag.</p>}
        </form>
      )}

      <Hint id={0} text={"The message is base64. That is a way to write text with other letters.\nSearch for a base64 decoder online and paste the message there."} />

      <section className="px-panel flex flex-col items-start gap-3 p-4 sm:p-6">
        <h2 className="px-title text-lg text-grape">Fullscreen levels</h2>
        <p className="text-muted">
          Helpdesk and Logic Lock run in fullscreen. Try it, then press Esc. In the contest, leaving or switching tabs counts as an exit, and
          {" "}{max} exits block the team.
        </p>
        <button
          type="button"
          className="px-btn px-btn-gold"
          onClick={() => {
            setFailed(false);
            document.documentElement.requestFullscreen().catch(() => setFailed(true));
          }}
        >
          Try fullscreen
        </button>
        {failed && <p role="alert" className="text-rose">Your browser refused fullscreen.</p>}
        {exits > 0 && (
          <p role="alert" className="border-4 border-rose bg-well p-4">
            {exits < max ? `Warning: exit ${exits} of ${max}.` : `Exit ${max} of ${max}. In the contest, the team is now blocked until an organizer unblocks it.`}
          </p>
        )}
      </section>

      {(tries > 0 || exits > 0) && (
        <button type="button" className="px-btn px-btn-alt" onClick={() => { setResult("idle"); setTries(0); setExits(0); }}>
          Restart demo
        </button>
      )}
    </>
  );
}
