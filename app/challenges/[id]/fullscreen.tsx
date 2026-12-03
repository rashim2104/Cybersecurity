"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { reportExit } from "@/app/actions";

const once = () => () => {};

const subscribe = (cb: () => void) => {
  document.addEventListener("fullscreenchange", cb);
  return () => document.removeEventListener("fullscreenchange", cb);
};

export function Fullscreen({ id, max, children }: { id: number; max: number; children: ReactNode }) {
  const full = useSyncExternalStore(subscribe, () => Boolean(document.fullscreenElement), () => false);
  const supported = useSyncExternalStore(subscribe, () => document.fullscreenEnabled === true, () => true);
  // Phones get no fullscreen gate: students solve on phones and need other apps (notes, maps) mid-level.
  const phone = useSyncExternalStore(once, () => matchMedia("(pointer: coarse)").matches, () => false);
  // Browsers without page fullscreen (iPhone) still get tab-switch checks.
  const [begun, setBegun] = useState(false);
  const router = useRouter();
  const [exits, setExits] = useState<number>();
  const [failed, setFailed] = useState(false);
  const active = useRef(false);
  const open = supported ? full : begun;

  useEffect(() => {
    let leaving = false;
    async function strike() {
      if (!active.current || leaving) return;
      active.current = false;
      const res = await reportExit(id).catch(() => null);
      if (res?.blocked) router.replace("/login");
      else if (res?.exits) setExits(res.exits);
    }
    const onFull = () => {
      if (document.fullscreenElement) active.current = true;
      else strike();
    };
    const onHide = () => {
      if (document.hidden) strike();
      else if (document.fullscreenElement) active.current = true;
      else if (!document.fullscreenEnabled) setBegun(false);
    };
    const onLeave = () => {
      leaving = true;
    };
    document.addEventListener("fullscreenchange", onFull);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onLeave);
    return () => {
      document.removeEventListener("fullscreenchange", onFull);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onLeave);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [id, router]);

  async function enter() {
    if (supported) {
      setFailed(false);
      // Chrome sometimes refuses with "not granted" despite a real click; retry while the click still counts.
      for (let i = 0; i < 4; i++) {
        if (i) await new Promise((r) => setTimeout(r, 400));
        if (await document.documentElement.requestFullscreen().then(() => true, () => false)) return;
      }
      setFailed(true);
    } else {
      active.current = true;
      setBegun(true);
    }
  }

  if (phone) return <div className="flex flex-col gap-8">{children}</div>;

  return (
    <>
      {exits !== undefined && (
        <p role="alert" className="border-4 border-rose bg-well p-4">
          Warning: you left this level. Exit {exits} of {max}. At {max}, your team is blocked and only an organizer can unblock it.
        </p>
      )}
      {!open && (
        <div className="flex flex-col items-start gap-3 px-panel p-6">
          <p className="px-title text-lg text-grape">{supported ? "This level runs in fullscreen" : "Stay on this tab for this level"}</p>
          <p className="text-muted">
            Leaving fullscreen or switching tabs counts as an exit. {max} exits across all fullscreen levels block your team. To leave
            safely, use the “All challenges” link.
          </p>
          <button onClick={enter} className="px-btn">
            {supported ? "Enter fullscreen" : "Start level"}
          </button>
          {failed && <p role="alert" className="text-rose">Your browser refused fullscreen. Click the page and try again, or ask an organizer.</p>}
        </div>
      )}
      <div hidden={!open}>
        <div className="flex flex-col gap-8">{children}</div>
      </div>
    </>
  );
}
