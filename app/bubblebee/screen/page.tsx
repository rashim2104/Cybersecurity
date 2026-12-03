import { qrSvg } from "@/app/challenges/team-card";
import { contest } from "@/lib/contest";
import { sql } from "@/lib/db";
import { EVENT_NAME } from "@/lib/memories";
import { baseUrl } from "@/lib/players";
import { Mascot } from "../../mascot";
import { AutoRefresh } from "../auto-refresh";

/** For the projector: one QR code every participant scans to register. */
export default async function Screen() {
  const [base, { start, end }, teams] = await Promise.all([
    baseUrl(),
    contest(),
    sql<{ name: string; players: number }[]>`
      select t.name, (select count(*)::int from players p where p.team_id = t.id) as players from teams t order by t.created_at`,
  ]);
  const url = `${base}/register`;
  const qr = await qrSvg(url);
  const people = teams.reduce((s, t) => s + t.players, 0);
  return (
    <main className="pixel flex min-h-screen flex-col items-center gap-8 px-6 py-10">
      <AutoRefresh seconds={10} />
      <div className="flex items-center gap-6">
        <Mascot size={96} className="px-bob" />
        <h1 className="px-logo px-glitch text-3xl text-grape sm:text-6xl">{EVENT_NAME}</h1>
      </div>
      <p className="px-title text-center text-2xl">
        {end && start ? "Contest over! On your team\u2019s phone, show the memories QR to your teammates." : "ONE person per team scans to register: your name, email and your teammates\u2019 names"}
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt={`QR code to register: ${url}`} className="px-glow w-[min(70vw,460px)] border-2 bg-white p-3" />
      <p className="font-mono text-xl">{url}</p>
      <p className="text-xl text-muted">
        {teams.length} teams · {people} players{start && !end ? " · contest is live" : ""}
      </p>
      <ul className="flex max-w-5xl flex-wrap justify-center gap-3">
        {teams.map((t) => (
          <li key={t.name} className="px-panel px-4 py-2 text-lg">
            {t.name} <span className="text-muted">· {t.players}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}

export const instant = false;
