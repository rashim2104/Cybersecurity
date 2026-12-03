import { ImageResponse } from "next/og";
import { Fragment, isValidElement, type ReactNode } from "react";
import { requireTeam } from "@/lib/session";

const unwrap = (n: ReactNode) =>
  isValidElement<{ children: ReactNode }>(n) && n.type === Fragment ? n.props.children : n;

const box = (style: React.CSSProperties, children: ReactNode) => (
  <div style={{ display: "flex", ...style }}>{unwrap(children)}</div>
);

const quote = (line: string) =>
  box(
    { width: "100%", height: "100%", background: "#000", color: "#fff", flexDirection: "column", justifyContent: "center", padding: 60 },
    <>
      {box({ fontSize: 120, color: "#facc15", lineHeight: 1 }, "“")}
      {box({ fontSize: 48, fontWeight: 700, lineHeight: 1.3 }, line)}
      {box({ marginTop: 32, fontSize: 40 }, "😎🔥")}
    </>,
  );

const rows = (items: [ReactNode, string][], bg: string[]) =>
  box(
    { width: "100%", height: "100%", flexDirection: "column" },
    items.map(([left, right], i) => (
      <div key={i} style={{ display: "flex", flex: 1, borderBottom: "4px solid #000" }}>
        {box({ width: "45%", background: bg[i], alignItems: "center", justifyContent: "center", fontSize: 90 }, left)}
        {box({ flex: 1, background: "#fff", alignItems: "center", padding: 32, fontSize: 38, color: "#111" }, right)}
      </div>
    )),
  );

const label = (emoji: string, text: string, size = 140) =>
  box(
    { flexDirection: "column", alignItems: "center", gap: 12 },
    <>
      {box({ fontSize: size }, emoji)}
      {box({ fontSize: 32, background: "#fff", color: "#111", padding: "4px 14px", borderRadius: 8 }, text)}
    </>,
  );

const MEMES: Record<string, ReactNode> = {
  pokiri: quote("Evadu kodithe dimma tirigi mind block aipothundo… vaade Pandu gaadu."),
  baasha: quote("Naan oru thadava sonna… nooru thadava sonna maadhiri."),
  padayappa: quote("En vazhi… thani vazhi."),
  fine: box(
    { width: "100%", height: "100%", background: "#f59e0b", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 },
    <>
      {box({ fontSize: 110 }, "🔥🔥🐶☕🔥🔥")}
      {box({ fontSize: 56, background: "#fff", color: "#111", padding: "12px 32px", borderRadius: 40 }, "this is fine.")}
    </>,
  ),
  galaxy: rows(
    [
      ["🧠", "console.log everywhere"],
      ["🧠✨", "breakpoints"],
      ["🌟🧠🌟", "reading the docs"],
      ["🌌🧠🌌", "explaining it to a rubber duck 🦆"],
    ],
    ["#e5e7eb", "#93c5fd", "#6366f1", "#1e1b4b"],
  ),
  pigeon: box(
    { width: "100%", height: "100%", background: "#a7f3d0", flexDirection: "column", justifyContent: "space-between", padding: 40 },
    <>
      {box(
        { justifyContent: "space-around", alignItems: "center", flex: 1 },
        <>
          {label("🧑‍💼", "me")}
          {label("🦋", "fixing one typo", 110)}
        </>,
      )}
      {box({ justifyContent: "center", fontSize: 54, fontWeight: 700, color: "#111" }, "is this a promotion?")}
    </>,
  ),
  distracted: box(
    { width: "100%", height: "100%", background: "#bfdbfe", justifyContent: "space-around", alignItems: "center" },
    <>
      {label("🚂⛰️", "hills + toy train", 110)}
      {label("🧍‍♀️", "me")}
      {label("🏢", "Kestrel Labs", 110)}
    </>,
  ),
  stonks: box(
    { width: "100%", height: "100%", background: "#1e3a8a", color: "#fff", flexDirection: "column", alignItems: "center", justifyContent: "center" },
    <>
      {box({ fontSize: 160 }, "☕📈")}
      {box({ fontSize: 80, fontWeight: 800, letterSpacing: 4 }, "CHAI STONKS")}
    </>,
  ),
  drake: rows(
    [
      ["🙅‍♂️", "posting the flag in plain text"],
      ["😏👉", "reverse it, then base64"],
    ],
    ["#fde68a", "#fde68a"],
  ),
};

export async function GET(_req: Request, { params }: RouteContext<"/social/img/[id]">) {
  await requireTeam();
  const meme = MEMES[(await params).id];
  if (!meme) return new Response("Not found", { status: 404 });
  return new ImageResponse(meme as React.ReactElement, { width: 1000, height: 800, headers: { "cache-control": "private, max-age=3600" } });
}
