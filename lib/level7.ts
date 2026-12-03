const MORSE: Record<string, string> = {
  a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-", l: ".-..", m: "--",
  n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--..",
};

export const morse = (text: string) => [...text.toLowerCase()].map((c) => MORSE[c] ?? "").filter(Boolean).join(" ");

// 16-bit mono 22.05 kHz: plays on every phone (iPhone and some Android players reject 8-bit / 8 kHz WAV).
const RATE = 22050;
const UNIT = 0.08;
const FADE = Math.round(0.004 * RATE); // 4 ms ramps: no clicks between beeps, cleaner for online decoders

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
    for (let i = 0; i < len; i++) {
      const env = on ? Math.min(1, i / FADE, (len - 1 - i) / FADE) : 0;
      samples.push(Math.round(env * 0.6 * 32767 * Math.sin((2 * Math.PI * 700 * i) / RATE)));
    }
  }
  const bytes = samples.length * 2;
  const wav = Buffer.alloc(44 + bytes);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + bytes, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * 2, 28); // byte rate
  wav.writeUInt16LE(2, 32); // block align
  wav.writeUInt16LE(16, 34); // bits
  wav.write("data", 36);
  wav.writeUInt32LE(bytes, 40);
  samples.forEach((v, i) => wav.writeInt16LE(v, 44 + i * 2));
  return (cached = wav);
}
