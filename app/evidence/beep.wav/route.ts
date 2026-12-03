import { beep } from "@/lib/level7";
import { getTeam } from "@/lib/session";

export async function GET() {
  const team = await getTeam();
  if (!team) return new Response("Register first.", { status: 403 });
  return new Response(new Uint8Array(beep()), {
    headers: { "content-type": "audio/wav", "content-disposition": 'inline; filename="intercept_0417.wav"' },
  });
}
