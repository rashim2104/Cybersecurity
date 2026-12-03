const MORSE: Record<string, string> = {
  a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-", l: ".-..", m: "--",
  n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--..",
};

export const morse = (text: string) => [...text.toLowerCase()].map((c) => MORSE[c] ?? "").filter(Boolean).join(" ");

const RATE = 8000;
const UNIT = 0.08;

let cached: Buffer | undefined;

export function beep() {
  if (cached) return cached;
  const inner = process.env.FLAG_7?.match(/\{(.*)\}/)?.[1] ?? "";
  const units: [boolean, number][] = [[false, 7]];
  for (const letter of morse(inner).split(" ")) {
    for (const s of letter) units.push([true, s === "." ? 1 : 3], [false, 1]);
    units.push([false, 2]);
  }
  units.push([false, 7]);
  const samples: number[] = [];
  for (const [on, n] of units) {
    const len = Math.round(n * UNIT * RATE);
    for (let i = 0; i < len; i++) samples.push(on ? 128 + Math.round(90 * Math.sin((2 * Math.PI * 700 * i) / RATE)) : 128);
  }
  const wav = Buffer.alloc(44 + samples.length);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + samples.length, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(samples.length, 40);
  Buffer.from(samples).copy(wav, 44);
  return (cached = wav);
}
