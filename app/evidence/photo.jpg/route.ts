import { photo } from "@/lib/level3";
import { getTeam } from "@/lib/session";

export async function GET() {
  const team = await getTeam();
  if (!team) return new Response("Register first.", { status: 403 });
  return new Response(new Uint8Array(photo()), {
    headers: { "content-type": "image/jpeg", "content-disposition": 'inline; filename="IMG_20261114_174210.jpg"' },
  });
}
