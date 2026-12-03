import { ImageResponse } from "next/og";

let cached: string | undefined;

export async function blob() {
  if (cached) return cached;
  const png = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 48, background: "#fffbe6", color: "#1c1917", fontSize: 30 }}>
        <div style={{ fontFamily: "monospace", fontSize: 48 }}>{"hexa{key}"}</div>
        <div style={{ marginTop: 24, fontSize: 26, color: "#57534e" }}>key = the blue mountains of Tamil Nadu, in one word</div>
      </div>
    ),
    { width: 1000, height: 300 },
  );
  cached = Buffer.from(await png.arrayBuffer()).toString("base64");
  return cached;
}
