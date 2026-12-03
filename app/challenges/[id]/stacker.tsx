"use client";

import { useRef, useState, type PointerEvent } from "react";

const START = { x: 0.06, y: 0.1 };
const SNAP = 16;

// Drag half 2 over half 1. Offsets are fractions of the image size; within SNAP image pixels snaps to an exact fit.
export function Stacker() {
  const [at, setAt] = useState(START);
  const drag = useRef<{ x: number; y: number; from: typeof START; w: number; h: number }>(null);

  function down(e: PointerEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    img.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, from: at, w: img.clientWidth, h: img.clientHeight };
  }

  function move(e: PointerEvent<HTMLImageElement>) {
    const d = drag.current;
    if (!d) return;
    setAt({ x: d.from.x + (e.clientX - d.x) / d.w, y: d.from.y + (e.clientY - d.y) / d.h });
  }

  function up(e: PointerEvent<HTMLImageElement>) {
    drag.current = null;
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
    setAt((p) => (Math.abs(p.x * w) <= SNAP && Math.abs(p.y * h) <= SNAP ? { x: 0, y: 0 } : p));
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="px-title text-grape">Stacker</p>
      <p className="text-base text-muted">Drag the top half with your finger or mouse.</p>
      <div className="relative overflow-hidden bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/evidence/half?n=1" alt="Half 1, bottom layer" className="block w-full" style={{ imageRendering: "pixelated" }} draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/evidence/half?n=2"
          alt="Half 2, top layer you can drag"
          draggable={false}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="absolute inset-0 w-full cursor-grab touch-none active:cursor-grabbing"
          style={{
            imageRendering: "pixelated",
            transform: `translate(${at.x * 100}%, ${at.y * 100}%)`,
          }}
        />
      </div>
      <button type="button" onClick={() => setAt(START)} className="w-fit px-btn px-btn-alt">Reset</button>
    </div>
  );
}
