"use client";

import { useActionState } from "react";
import { submitFlag } from "@/app/actions";

export function FlagForm({ id, placeholder }: { id: number; placeholder: string }) {
  const [state, action, pending] = useActionState(submitFlag.bind(null, id), {});
  return (
    <form action={action} className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <input
          name="flag"
          required
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          aria-label="Flag"
          className={`px-input flex-1 ${state.error && !pending ? "px-shake border-rose" : ""}`}
        />
        <button
          disabled={pending}
          className="px-btn"
        >
          {pending ? "Checking…" : "Submit"}
        </button>
      </div>
      {state.error && <p role="alert" className="text-rose">{state.error}</p>}
    </form>
  );
}
