"use client";

import { useEffect, useState } from "react";

const SRC = "/evidence/beep.wav";

/**
 * Plays the intercept from an in-memory blob. Phones (iPhone Safari above all) are picky about how <audio> streams
 * a file from a server: byte ranges, lengths, cookies. A blob URL avoids all of that. Falls back to the plain URL.
 */
export function MorsePlayer() {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let url: string | null = null;
    let live = true;
    fetch(SRC, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((buf) => {
        url = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
        if (live) setSrc(url);
      })
      .catch(() => live && setSrc(SRC));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);
  if (!src) return <p className="text-muted">Loading intercept…</p>;
  return <audio controls preload="auto" src={src} className="w-full" aria-label="Intercepted transmission" />;
}
