"use client";

import { useRef } from "react";
import { logHint } from "@/app/actions";

export function Hint({ id, text }: { id: number; text: string }) {
  const logged = useRef(false);
  return (
    <details
      className="px-panel p-4"
      onToggle={(e) => {
        if (e.currentTarget.open && !logged.current) {
          logged.current = true;
          logHint(id);
        }
      }}
    >
      <summary className="px-title cursor-pointer text-lg text-grape">Open hint chest</summary>
      {text.includes("\n") ? (
        <ul className="mt-3 flex list-[square] flex-col gap-2 pl-6">
          {text.split("\n").map((t) => <li key={t}>{t}</li>)}
        </ul>
      ) : (
        <p className="mt-3">{text}</p>
      )}
    </details>
  );
}
