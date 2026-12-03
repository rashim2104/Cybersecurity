"use client";

import { zipSync } from "fflate";
import { useEffect, useRef, useState } from "react";
import { COLORS, ROWS } from "@/app/mascot";
import {
  cleared, EVENT_NAME, EVENT_TAGLINE, linkedInPost, ORGANISER, ordinal, PROGRAMME, teammates, type Memories,
} from "@/lib/memories";

const W = 1080, H = 1350; // 4:5, the portrait size LinkedIn and Instagram show uncropped
const C = { paper: "#fff8ea", panel: "#ffffff", well: "#f3eefc", line: "#6a5fa8", grape: "#5b3fb0", ink: "#2a2547", muted: "#5a5478", leaf: "#1b7a43", gold: "#ffdf85", mint: "#9be8b4", shadow: "#d5cbee" };
const CAT: Record<string, string> = { Crypto: "#8a5600", Forensics: "#1b7a43", OSINT: "#b3243f", "Social Engineering": "#7434b0", Misc: "#9c4500" };

const slug = (s: string) => s.normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "player";

function fonts() {
  const css = getComputedStyle(document.documentElement);
  const pick = (v: string, fb: string) => `${css.getPropertyValue(v).trim() || fb}, ${fb}`;
  return { title: pick("--font-press-start", "monospace"), sans: pick("--font-geist-sans", "sans-serif") };
}

function canvas() {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  return [c, c.getContext("2d")!] as const;
}

function panel(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill = C.panel) {
  g.fillStyle = C.shadow; g.fillRect(x + 10, y + 10, w, h);
  g.fillStyle = fill; g.fillRect(x, y, w, h);
  g.strokeStyle = C.line; g.lineWidth = 8; g.strokeRect(x + 4, y + 4, w - 8, h - 8);
}

function mascot(g: CanvasRenderingContext2D, x: number, y: number, px: number) {
  ROWS.forEach((row, ry) => [...row].forEach((ch, rx) => {
    if (!COLORS[ch]) return;
    g.fillStyle = COLORS[ch]; g.fillRect(x + rx * px, y + ry * px, px, px);
  }));
}

/** Draws text shrunk to fit maxW, or wrapped onto lines when `lines` > 1. Returns the y after the last line. */
function text(g: CanvasRenderingContext2D, s: string, x: number, y: number, o: { font: string; size: number; color: string; maxW: number; align?: CanvasTextAlign; lines?: number; lh?: number; bold?: boolean }) {
  g.fillStyle = o.color; g.textAlign = o.align ?? "left"; g.textBaseline = "top";
  let size = o.size;
  const set = () => (g.font = `${o.bold ? "700 " : ""}${size}px ${o.font}`);
  set();
  if ((o.lines ?? 1) === 1) {
    while (g.measureText(s).width > o.maxW && size > 12) { size -= 2; set(); }
    g.fillText(s, x, y);
    return y + size * (o.lh ?? 1.3);
  }
  const words = s.split(" "), out: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > o.maxW && line) { out.push(line); line = w; } else line = next;
  }
  if (line) out.push(line);
  const shown = out.slice(0, o.lines);
  if (out.length > shown.length) shown[shown.length - 1] += " …";
  shown.forEach((l, i) => g.fillText(l, x, y + i * size * (o.lh ?? 1.35)));
  return y + shown.length * size * (o.lh ?? 1.35);
}

/** The personal card: name, team, place, points, the 9 levels. Made for a LinkedIn post. */
function drawCertificate(m: Memories) {
  const [c, g] = canvas();
  const f = fonts();
  g.fillStyle = C.paper; g.fillRect(0, 0, W, H);
  // pixel border
  for (let i = 0; i < W; i += 40) { g.fillStyle = (i / 40) % 2 ? C.grape : C.mint; g.fillRect(i, 0, 40, 16); g.fillRect(W - i - 40, H - 16, 40, 16); }
  mascot(g, 70, 70, 10);
  text(g, EVENT_NAME.toUpperCase(), 280, 92, { font: f.title, size: 52, color: C.grape, maxW: 730 });
  text(g, EVENT_TAGLINE, 282, 172, { font: f.sans, size: 30, color: C.muted, maxW: 730 });

  panel(g, 60, 260, W - 120, 470);
  text(g, "CERTIFICATE OF PARTICIPATION", W / 2, 312, { font: f.title, size: 26, color: C.leaf, maxW: W - 200, align: "center" });
  text(g, "This is to celebrate", W / 2, 400, { font: f.sans, size: 30, color: C.muted, maxW: W - 200, align: "center" });
  text(g, m.player.name, W / 2, 452, { font: f.sans, bold: true, size: 76, color: C.ink, maxW: W - 200, align: "center" });
  const mates = teammates(m);
  const y = text(g, `who played ${m.player.captain ? "as captain of" : "in"} team “${m.team.name}”`, W / 2, 572, { font: f.sans, size: 34, color: C.ink, maxW: W - 200, align: "center" });
  if (mates.length) text(g, `with ${mates.join(" · ")}`, W / 2, y + 6, { font: f.sans, size: 28, color: C.muted, maxW: W - 200, align: "center", lines: 2 });

  const done = cleared(m);
  const stats: [string, string][] = [
    ["PLACE", m.rank ? `${ordinal(m.rank)}/${m.teamCount}` : "–"],
    ["POINTS", `${m.score}`],
    ["LEVELS", `${done.length}/${m.levels.length}`],
  ];
  const bw = (W - 120 - 2 * 30) / 3;
  stats.forEach(([k, v], i) => {
    const x = 60 + i * (bw + 30);
    panel(g, x, 780, bw, 190, i === 0 && m.rank === 1 ? C.gold : C.panel);
    text(g, k, x + bw / 2, 812, { font: f.title, size: 22, color: C.muted, maxW: bw - 40, align: "center" });
    text(g, v, x + bw / 2, 862, { font: f.title, size: 46, color: C.grape, maxW: bw - 40, align: "center" });
  });

  // one square per level, green when cleared
  const n = m.levels.length, gap = 14, sq = Math.min(96, (W - 120 - gap * (n - 1)) / n);
  const x0 = (W - (sq * n + gap * (n - 1))) / 2;
  m.levels.forEach((l, i) => {
    const x = x0 + i * (sq + gap);
    g.fillStyle = l.solved ? C.mint : C.well; g.fillRect(x, 1020, sq, sq);
    g.strokeStyle = l.solved ? C.leaf : C.line; g.lineWidth = 6; g.strokeRect(x + 3, 1023, sq - 6, sq - 6);
    g.fillStyle = CAT[l.category] ?? C.ink; g.fillRect(x + 12, 1020 + sq - 22, sq - 24, 8);
    text(g, l.solved ? "✓" : "·", x + sq / 2, 1040, { font: f.sans, size: 40, color: l.solved ? C.leaf : C.muted, maxW: sq, align: "center" });
  });
  text(g, "Crypto · Forensics · OSINT · Social Engineering · Misc", W / 2, 1140, { font: f.sans, size: 26, color: C.muted, maxW: W - 160, align: "center" });

  text(g, `${PROGRAMME} · ${ORGANISER}`, W / 2, 1220, { font: f.title, size: 24, color: C.ink, maxW: W - 160, align: "center" });
  text(g, m.date, W / 2, 1268, { font: f.sans, size: 28, color: C.muted, maxW: W - 160, align: "center" });
  return c;
}

/** The team's scorecard: every level with category, points and solve time. */
function drawScorecard(m: Memories) {
  const [c, g] = canvas();
  const f = fonts();
  g.fillStyle = C.paper; g.fillRect(0, 0, W, H);
  mascot(g, 60, 56, 7);
  text(g, "TEAM SCORECARD", 220, 70, { font: f.title, size: 38, color: C.grape, maxW: 800 });
  text(g, `${EVENT_NAME} · ${m.date}`, 222, 130, { font: f.sans, size: 28, color: C.muted, maxW: 800 });

  panel(g, 60, 210, W - 120, 200);
  text(g, m.team.name, 100, 240, { font: f.title, size: 36, color: C.ink, maxW: W - 200 });
  text(g, m.team.members.join(" · "), 100, 300, { font: f.sans, size: 28, color: C.muted, maxW: W - 200, lines: 2 });

  const rows = m.levels;
  const top = 450, rh = Math.min(76, (1130 - top) / rows.length);
  panel(g, 60, top - 20, W - 120, rh * rows.length + 40);
  rows.forEach((l, i) => {
    const y = top + i * rh;
    if (i % 2) { g.fillStyle = C.well; g.fillRect(72, y, W - 144, rh); }
    g.fillStyle = CAT[l.category] ?? C.ink; g.fillRect(90, y + rh / 2 - 9, 18, 18);
    text(g, l.title, 130, y + rh / 2 - 17, { font: f.sans, size: 32, color: C.ink, maxW: 360 });
    text(g, l.category, 500, y + rh / 2 - 14, { font: f.sans, size: 26, color: C.muted, maxW: 230 });
    text(g, `${l.points}`, 790, y + rh / 2 - 14, { font: f.sans, size: 26, color: C.muted, maxW: 80, align: "right" });
    text(g, l.solved ? `✓ ${l.time}` : "—", W - 100, y + rh / 2 - 14, { font: f.sans, size: 26, color: l.solved ? C.leaf : C.muted, maxW: 180, align: "right" });
  });

  const by = 1180;
  panel(g, 60, by, W - 120, 120, m.rank === 1 ? C.gold : C.panel);
  text(g, `${m.rank ? `${ordinal(m.rank)} of ${m.teamCount} teams` : "–"}   ·   ${m.score} / ${m.total} points   ·   ${cleared(m).length}/${m.levels.length} levels`, W / 2, by + 26, { font: f.title, size: 24, color: C.ink, maxW: W - 200, align: "center" });
  text(g, `Solve times from the contest start${m.duration ? ` · contest length ${m.duration}` : ""} · hints opened: ${m.hints}`, W / 2, by + 72, { font: f.sans, size: 24, color: C.muted, maxW: W - 200, align: "center" });
  return c;
}

const blobOf = (c: HTMLCanvasElement) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("Could not draw the card."))), "image/png"));

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function copyText(s: string) {
  try { await navigator.clipboard.writeText(s); return true; } catch { /* older browsers */ }
  const ta = Object.assign(document.createElement("textarea"), { value: s, readOnly: true });
  ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  const ok = document.execCommand("copy"); ta.remove();
  return ok;
}

async function buildZip(m: Memories) {
  const enc = new TextEncoder();
  const png = async (c: HTMLCanvasElement) => new Uint8Array(await (await blobOf(c)).arrayBuffer());
  const done = cleared(m);
  const files: Record<string, [Uint8Array, { level: 0 | 6 }]> = {
    "01-my-certificate.png": [await png(drawCertificate(m)), { level: 0 }],
    "02-team-scorecard.png": [await png(drawScorecard(m)), { level: 0 }],
    "linkedin-post.txt": [enc.encode(linkedInPost(m) + "\n"), { level: 6 }],
    "README.txt": [enc.encode([
      `${EVENT_NAME} · ${PROGRAMME} · ${ORGANISER} · ${m.date}`,
      `Player: ${m.player.name}${m.player.captain ? " (captain)" : ""}`,
      `Team: ${m.team.name} · ${m.team.members.join(", ")}`,
      `Final position: ${m.rank ? `${ordinal(m.rank)} of ${m.teamCount}` : "–"} · ${m.score} / ${m.total} points · ${done.length}/${m.levels.length} levels`,
      "",
      "Levels cleared:",
      ...(done.length ? done.map((l) => `  ✓ ${l.title} (${l.category}, ${l.points} points) at ${l.time}`) : ["  none"]),
      "",
      "Inside: your certificate card (made for LinkedIn), your team's scorecard, and linkedin-post.txt ready to paste.",
    ].join("\n") + "\n"), { level: 6 }],
  };
  return new Blob([zipSync(files) as BlobPart], { type: "application/zip" });
}

export function MemoriesPanel({ m }: { m: Memories }) {
  const [cards, setCards] = useState<{ cert: string; score: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [showPost, setShowPost] = useState(false);
  const cert = useRef<HTMLCanvasElement | null>(null);
  const certFile = useRef<File | null>(null);
  const post = linkedInPost(m);
  const name = slug(m.player.name);

  useEffect(() => {
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      const c = (cert.current = drawCertificate(m));
      setCards({ cert: c.toDataURL("image/png"), score: drawScorecard(m).toDataURL("image/png") });
      // ready before the tap: phones only allow share() straight from a tap, not after an await
      blobOf(c).then((b) => { if (live) certFile.current = new File([b], `HexaQuest-${slug(m.player.name)}.png`, { type: "image/png" }); });
    });
    return () => { live = false; };
  }, [m]);

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label); setMsg(null);
    try { await fn(); } catch (e) { if ((e as Error).name !== "AbortError") setMsg({ ok: false, text: (e as Error).message }); } finally { setBusy(null); }
  }

  const download = () => run("Packing your memories…", async () => {
    save(await buildZip(m), `HexaQuest-Memories-${name}.zip`);
    setMsg({ ok: true, text: "Memories downloaded. Open the ZIP from your Files / Downloads app." });
  });

  function shareCard() {
    const file = certFile.current;
    if (!file) return;
    setMsg(null);
    if (navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file], title: EVENT_NAME, text: post })
        .then(() => setMsg({ ok: true, text: "Shared. If LinkedIn opened with an empty post, tap “Copy LinkedIn post” and paste it." }))
        .catch((e: Error) => e.name !== "AbortError" && setMsg({ ok: false, text: "Sharing failed. Use “Save card image” and add it to your post." }));
    } else {
      save(file, file.name);
      setMsg({ ok: true, text: "This browser can't share files, so the card was saved instead. Add it to your LinkedIn post." });
    }
  }

  const copyPost = () => run("Copying…", async () => {
    const ok = await copyText(post);
    setShowPost(true);
    setMsg(ok
      ? { ok: true, text: "LinkedIn post copied. Tap “Open LinkedIn”, paste it, add your certificate card, and tag the people named in it." }
      : { ok: false, text: "Could not copy automatically. Select the text below and copy it." });
  });

  return (
    <section className="flex flex-col gap-5">
      <div className="px-panel flex flex-col gap-2 p-4">
        <h2 className="px-title text-xl text-grape">Your memories are ready</h2>
        <p>
          {m.rank ? <><b>{ordinal(m.rank)}</b> of {m.teamCount} teams · </> : null}
          <b className="tabular-nums">{m.score}</b> / {m.total} points · {cleared(m).length}/{m.levels.length} levels
        </p>
      </div>
      {cards ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cards.cert} alt={`Certificate card for ${m.player.name}, team ${m.team.name}`} className="w-full border-4 border-line" />
      ) : (
        <div className="grid aspect-[4/5] w-full place-items-center border-4 border-line bg-well text-muted">Drawing your card…</div>
      )}
      <div className="grid gap-3">
        <button className="px-btn w-full! min-h-14" onClick={download} disabled={!!busy}>{busy === "Packing your memories…" ? busy : "Download memories (ZIP)"}</button>
        <button className="px-btn px-btn-gold w-full! min-h-14" onClick={copyPost} disabled={!!busy}>Copy LinkedIn post</button>
        <a
          className="px-btn px-btn-alt w-full! min-h-14 text-center"
          href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(post)}`}
          target="_blank"
          rel="noreferrer"
        >
          Open LinkedIn
        </a>
        <button className="px-btn px-btn-alt w-full! min-h-14" onClick={shareCard} disabled={!!busy || !cards}>Share my card</button>
        {cards && (
          <button className="px-btn px-btn-alt w-full! min-h-14" disabled={!!busy} onClick={() => run("Saving…", async () => save(await blobOf(cert.current!), `HexaQuest-${name}.png`))}>
            Save card image
          </button>
        )}
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`border-4 bg-panel p-3 ${msg.ok ? "border-leaf" : "border-rose text-rose"}`}>{msg.text}</p>}
      {showPost && (
        <textarea readOnly value={post} aria-label="Your LinkedIn post" onFocus={(e) => e.currentTarget.select()} className="px-input min-h-72 w-full text-sm" />
      )}
      <details className="px-panel p-4">
        <summary className="px-title cursor-pointer">Team scorecard</summary>
        {cards && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cards.score} alt={`Scorecard for team ${m.team.name}`} className="mt-4 w-full border-4 border-line" />
        )}
      </details>
      <p className="text-base text-muted">
        Teammates each have their own page (from their own QR scan), so everyone gets a certificate and a post with their own name.
      </p>
    </section>
  );
}
