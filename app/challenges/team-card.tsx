import QRCode from "qrcode";
import { removeMember } from "@/app/actions";
import { AddMember } from "@/app/team-form";
import { baseUrl, MAX_TEAM, memoryKey, roster } from "@/lib/players";

export async function qrSvg(url: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(await QRCode.toString(url, { type: "svg", margin: 2, color: { dark: "#03140c", light: "#ffffff" } }))}`;
}

/** During the contest: the team list (editable). After it: the memories QR every teammate scans. */
export async function TeamCard({ teamId, open, ended }: { teamId: string; open: boolean; ended: boolean }) {
  const people = await roster(teamId);
  if (ended) {
    const link = `${await baseUrl()}/m/${await memoryKey(teamId)}`;
    const qr = await qrSvg(link);
    return (
      <section className="px-panel px-glow flex flex-col items-center gap-4 p-5 text-center">
        <p className="px-kicker">&gt; memories.unlock()</p>
        <h2 className="px-logo text-xl text-grape">Scan for your memories</h2>
        <p className="text-muted">
          Show this screen to your team. Everyone scans it with their own phone, taps their name and downloads their certificate
          and LinkedIn post.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt={`QR code for your team's memories: ${link}`} className="w-full max-w-72 bg-white p-2" />
        <a href={link} className="px-btn">Open memories on this phone</a>
        <p className="text-sm text-muted">{people.map((p) => p.name).join(" · ")}</p>
      </section>
    );
  }
  return (
    <details open={open} className="px-panel p-4">
      <summary className="px-title cursor-pointer text-lg">Your team · {people.length}/{MAX_TEAM}</summary>
      <div className="mt-4 flex flex-col gap-3">
        <ul className="flex flex-col gap-2">
          {people.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 border-b border-line/60 pb-2">
              <span>
                {p.name}
                {p.captain && <span className="text-muted"> · registered the team</span>}
              </span>
              {!p.captain && (
                <form action={removeMember.bind(null, p.id)}>
                  <button className="text-sm text-rose underline underline-offset-4" aria-label={`Remove ${p.name}`}>Remove</button>
                </form>
              )}
            </li>
          ))}
        </ul>
        {people.length < MAX_TEAM && <AddMember />}
        <p className="text-sm text-muted">These names go on each person&apos;s certificate. Fix typos before the contest ends.</p>
      </div>
    </details>
  );
}
