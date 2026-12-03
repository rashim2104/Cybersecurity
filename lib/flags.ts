import { createHash, timingSafeEqual } from "node:crypto";

const hash = (s: string) => createHash("sha256").update(s.trim().toLowerCase()).digest();

export function checkFlag(level: number, input: string) {
  const expected = process.env[`FLAG_${level}`];
  if (!expected) return false;
  return timingSafeEqual(hash(input), hash(expected));
}

export const flagFormat = () => `${process.env.FLAG_2?.split("{")[0] || "hexa"}{...}`;
