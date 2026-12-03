// Pixel shield with a padlock. Drawn as SVG on pages and on the memory cards' canvas.
export const COLORS: Record<string, string> = { g: "#00ff9c", d: "#06281d", m: "#0d4a35", w: "#00ff9c", k: "#03140c", c: "#38d9f5" };

export const ROWS = [
  "..gggggggggggg..",
  ".gmmmmmmmmmmmmg.",
  "gmddddddddddddmg",
  "gdddddwwwwdddddg",
  "gddddwddddwddddg",
  "gddddwddddwddddg",
  "gdddwwwwwwwwdddg",
  "gdddwwwkkwwwdddg",
  "gdddwwwkkwwwdddg",
  "gdddwwwwkwwwdddg",
  "gdddwwwwwwwwdddg",
  ".gddddddddddddg.",
  ".gdddcdddddcddg.",
  "..gddddddddddg..",
  "...gddddddddg...",
  "....gggddggg....",
  "......gggg......",
];

export function Mascot({ size = 144, className = "" }: { size?: number; className?: string }) {
  const w = ROWS[0].length, h = ROWS.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={size} height={(size * h) / w} shapeRendering="crispEdges" aria-hidden className={`drop-shadow-[0_0_10px_rgba(0,255,156,0.45)] ${className}`}>
      {ROWS.flatMap((row, y) => [...row].map((c, x) => COLORS[c] && <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={COLORS[c]} />))}
    </svg>
  );
}
