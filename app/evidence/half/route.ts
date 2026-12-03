import type { NextRequest } from "next/server";
import { halves } from "@/lib/level8";
import { getTeam } from "@/lib/session";

export async function GET(req: NextRequest) {
  const team = await getTeam();
  if (!team) return new Response("Register first.", { status: 403 });
  const n = req.nextUrl.searchParams.get("n") === "2" ? 2 : 1;
  return new Response(new Uint8Array(halves()[n - 1]), {
    headers: { "content-type": "image/png", "content-disposition": `inline; filename="half_${n}.png"` },
  });
}
