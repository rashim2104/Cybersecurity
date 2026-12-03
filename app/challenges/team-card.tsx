import QRCode from "qrcode";
import Link from "next/link";
import { CopyButton } from "@/app/copy-button";
import { baseUrl, joinCode, MAX_TEAM, roster } from "@/lib/players";

export async function qrSvg(url: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(await QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#2a2547", light: "#ffffff" } }))}`;
}

/** Team roster + the QR code teammates scan to add their name and email. Collapsed once the contest is running. */
export async function TeamCard({ teamId, open, ended }: { teamId: string; open: boolean; ended: boolean }) {
  const [code, people, base] = await Promise.all([joinCode(teamId), roster(teamId), baseUrl()]);
  const link = `${base}/join/${code}`;
  const qr = ended ? null : await qrSvg(link);
  return (
    <details open={open} className="px-panel p-4">
      <summary className="px-title cursor-pointer text-lg">
        {ended ? "Memories for every player" : `Your team · ${people.length}/${MAX_TEAM} players`}
      </summary>
      <div className="mt-4 flex flex-col gap-4">
        {ended ? (
          <p>The contest is over. Each player opens their own page to download memories and copy their LinkedIn post:</p>
        ) : (
          <p className="text-muted">
            Every teammate scans this QR code with their own phone and types their name and email. Their phone does not log
            this one out: your team keeps playing here.
          </p>
        )}
        {qr && (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR code to join your team: ${link}`} className="size-56 border-4 border-line bg-white" />
            <div className="flex flex-col items-center gap-3 sm:items-start">
              <p className="text-muted">Team code</p>
              <p className="font-mono text-4xl font-bold tracking-[0.3em] text-grape">{code}</p>
              <CopyButton text={link} label="Copy join link" />
            </div>
          </div>
        )}
        <ul className="flex flex-col gap-2">
          {people.map((p) => (
            <li key={p.memory_key} className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-well pb-2">
              <span>{p.name}{p.captain ? <span className="text-muted"> · captain</span> : null}</span>
              {ended && <Link href={`/m/${p.memory_key}`} className="px-link">Memories →</Link>}
            </li>
          ))}
          {!people.length && <li className="text-muted">Nobody yet. Scan the code to add yourselves.</li>}
        </ul>
      </div>
    </details>
  );
}
