import { createCipheriv, createHash } from "node:crypto";
import { crc32, deflateSync } from "node:zlib";

const FONT: Record<string, string> = {
  a: ".###./#...#/#...#/#####/#...#/#...#/#...#", b: "####./#...#/#...#/####./#...#/#...#/####.", c: ".####/#..../#..../#..../#..../#..../.####",
  d: "####./#...#/#...#/#...#/#...#/#...#/####.", e: "#####/#..../#..../####./#..../#..../#####", f: "#####/#..../#..../####./#..../#..../#....",
  g: ".####/#..../#..../#.###/#...#/#...#/.###.", h: "#...#/#...#/#...#/#####/#...#/#...#/#...#", i: "#####/..#../..#../..#../..#../..#../#####",
  j: "..###/...#./...#./...#./...#./#..#./.##..", k: "#...#/#..#./#.#../##.../#.#../#..#./#...#", l: "#..../#..../#..../#..../#..../#..../#####",
  m: "#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#", n: "#...#/##..#/#.#.#/#..##/#...#/#...#/#...#", o: ".###./#...#/#...#/#...#/#...#/#...#/.###.",
  p: "####./#...#/#...#/####./#..../#..../#....", q: ".###./#...#/#...#/#...#/#.#.#/#..#./.##.#", r: "####./#...#/#...#/####./#.#../#..#./#...#",
  s: ".####/#..../#..../.###./....#/....#/####.", t: "#####/..#../..#../..#../..#../..#../..#..", u: "#...#/#...#/#...#/#...#/#...#/#...#/.###.",
  v: "#...#/#...#/#...#/#...#/#...#/.#.#./..#..", w: "#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#", x: "#...#/#...#/.#.#./..#../.#.#./#...#/#...#",
  y: "#...#/#...#/.#.#./..#../..#../..#../..#..", z: "#####/....#/...#./..#../.#.../#..../#####",
  "{": "..##./.#.../.#.../#..../.#.../.#.../..##.", "}": ".##../...#./...#./....#/...#./...#./.##..",
};

const SCALE = 8;
const PAD = 2;

function mask(text: string) {
  const glyphs = [...text.toLowerCase()].map((c) => FONT[c]?.split("/")).filter((g) => g !== undefined);
  const cols = glyphs.length * 6 - 1 + PAD * 2;
  const rows = 7 + PAD * 2;
  const on = (x: number, y: number) => {
    const gx = x - PAD, gy = y - PAD;
    if (gx < 0 || gy < 0 || gy >= 7 || gx % 6 === 5) return false;
    return glyphs[Math.floor(gx / 6)]?.[gy][gx % 6] === "#";
  };
  return { width: cols * SCALE, height: rows * SCALE, on: (px: number, py: number) => on(Math.floor(px / SCALE), Math.floor(py / SCALE)) };
}

function chunk(type: string, data: Buffer) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function png(width: number, height: number, pixel: (x: number, y: number) => number) {
  const raw = Buffer.alloc((width * 2 + 1) * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) raw[y * (width * 2 + 1) + 2 + x * 2] = pixel(x, y) ? 255 : 0;
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 4;
  return Buffer.concat([Buffer.from("\x89PNG\r\n\x1a\n", "latin1"), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

let cached: [Buffer, Buffer] | undefined;

export function halves() {
  if (cached) return cached;
  const flag = process.env.FLAG_8 ?? "";
  const m = mask(flag);
  // Same static on every server instance, so both halves always match.
  const key = createHash("sha256").update(`${process.env.SESSION_SECRET}:${flag}`).digest();
  const noise = createCipheriv("aes-256-ctr", key, Buffer.alloc(16)).update(Buffer.alloc(m.width * m.height));
  const a = (x: number, y: number) => noise[y * m.width + x] & 1;
  const b = (x: number, y: number) => a(x, y) ^ (m.on(x, y) ? 1 : 0);
  return (cached = [png(m.width, m.height, a), png(m.width, m.height, b)]);
}
