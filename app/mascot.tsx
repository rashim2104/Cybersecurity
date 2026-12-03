export const COLORS: Record<string, string> = { g: "#5fe38a", d: "#2f9e58", w: "#ffffff", k: "#0b0b1e", y: "#ffb92e", b: "#6a5fa8", r: "#ff8585" };

export const ROWS = [
  "............byyyy.",
  "............byyyyy",
  "............byyyy.",
  "....gggggg..b.....",
  "..ggggggggggb.....",
  ".gggggggggggg.....",
  ".gggwwggwwggg.....",
  "ggggwwggwwgggg....",
  "ggggwkggwkgggg....",
  "gggggggggggggg....",
  "ggrggkggkggrgg....",
  "ggggggkkgggggg....",
  "dggggggggggggd....",
  ".dddddddddddd.....",
];

export function Mascot({ size = 144, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 18 14" width={size} shapeRendering="crispEdges" aria-hidden className={className}>
      {ROWS.flatMap((row, y) => [...row].map((c, x) => COLORS[c] && <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={COLORS[c]} />))}
    </svg>
  );
}
