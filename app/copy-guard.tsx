"use client";

import { useEffect, useState, type ReactNode } from "react";

const EVENTS = ["copy", "cut", "paste", "dragstart", "drop"] as const;

export function CopyGuard({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const block = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      setNotice(true);
      clearTimeout(timer);
      timer = setTimeout(() => setNotice(false), 2500);
    };
    EVENTS.forEach((t) => document.addEventListener(t, block, true));
    return () => {
      clearTimeout(timer);
      EVENTS.forEach((t) => document.removeEventListener(t, block, true));
    };
  }, []);

  return (
    <div className="flex flex-1 flex-col select-none [&_input]:select-text [&_textarea]:select-text">
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center px-4">
        {notice && (
          <p className="pixel px-panel px-4 py-2 text-ink">
            Copy and paste are off. Use the Copy button where a level has one.
          </p>
        )}
      </div>
    </div>
  );
}
