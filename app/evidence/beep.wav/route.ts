import { beep } from "@/lib/level7";
import { getTeam } from "@/lib/session";

/** Serves the intercept with byte-range support: iPhone Safari will not play <audio> without 206 Partial Content. */
export async function GET(req: Request) {
  const team = await getTeam();
  if (!team) return new Response("Register first.", { status: 403 });
  const wav = beep();
  const headers = {
    "content-type": "audio/wav",
    "content-disposition": 'inline; filename="intercept_0417.wav"',
    "accept-ranges": "bytes",
    "cache-control": "private, max-age=3600",
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (!range || (!range[1] && !range[2])) {
    return new Response(new Uint8Array(wav), { headers: { ...headers, "content-length": String(wav.length) } });
  }
  // "bytes=a-b", "bytes=a-" or the suffix form "bytes=-n"
  let start = range[1] ? Number(range[1]) : Math.max(0, wav.length - Number(range[2]));
  let end = range[1] && range[2] ? Number(range[2]) : wav.length - 1;
  end = Math.min(end, wav.length - 1);
  if (start > end || start >= wav.length) {
    return new Response(null, { status: 416, headers: { ...headers, "content-range": `bytes */${wav.length}` } });
  }
  start = Math.max(0, start);
  return new Response(new Uint8Array(wav.subarray(start, end + 1)), {
    status: 206,
    headers: { ...headers, "content-length": String(end - start + 1), "content-range": `bytes ${start}-${end}/${wav.length}` },
  });
}
