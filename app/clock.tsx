"use client";

import { useEffect, useState } from "react";

export function Clock({ seconds, running }: { seconds: number; running: boolean }) {
  const [extra, setExtra] = useState(0);
  useEffect(() => {
    if (!running) return;
    const began = Date.now();
    const id = setInterval(() => setExtra(Math.floor((Date.now() - began) / 1000)), 1000);
    return () => clearInterval(id);
  }, [running, seconds]);
  const s = seconds + (running ? extra : 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return <span className="px-title tabular-nums">{Math.floor(s / 3600)}:{pad(Math.floor(s / 60) % 60)}:{pad(s % 60)}</span>;
}
