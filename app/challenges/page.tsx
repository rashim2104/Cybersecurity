import Link from "next/link";
import { logout } from "@/app/actions";
import { CATEGORIES, CATEGORY_COLOR, CHALLENGES, TOTAL_POINTS } from "@/lib/challenges";
import { contest, ist } from "@/lib/contest";
import { flagFormat } from "@/lib/flags";
import { requireTeam, solvedIds } from "@/lib/session";
import { Clock } from "../clock";
import { Mascot } from "../mascot";
import { Rules } from "../rules";
import { TeamCard } from "./team-card";

export default async function Board({ searchParams }: PageProps<"/challenges">) {
  const team = await requireTeam();
  const [{ start: started, end, seconds }, solved] = await Promise.all([contest(), solvedIds(team.id)]);
  const score = CHALLENGES.filter((c) => solved.has(c.id)).reduce((s, c) => s + c.points, 0);
  const query = await searchParams;
  const clearedId = Number(query.cleared);
  const cleared = CHALLENGES.find((c) => c.id === clearedId && solved.has(c.id));

  return (
    <main className="pixel mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10">
      <header className="px-panel flex flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex items-center gap-4">
            <Mascot size={64} />
            <h1 className="px-logo text-lg text-grape sm:text-2xl">Hexa Quest</h1>
          </div>
          <div className="flex min-w-0 flex-col">
            <p className="text-base text-muted">Team</p>
            <p className="px-title text-lg">{team.name}</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <p>Score <span className="text-grape tabular-nums">{score}</span> / {TOTAL_POINTS}</p>
          <p>{solved.size}/{CHALLENGES.length} levels clear</p>
        </div>
        <div aria-hidden style={{ gridTemplateColumns: `repeat(${CHALLENGES.length}, 1fr)` }} className="grid h-6 gap-1 border-4 border-line bg-well p-0.5">
          {CHALLENGES.map((c, i) => <span key={c.id} className={i < solved.size ? "bg-leaf" : "bg-panel"} />)}
        </div>
        <form className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base text-muted">Flag format: <code className="font-mono text-base text-leaf">{flagFormat()}</code> · letters only · any case</p>
          <button formAction={logout} className="px-btn px-btn-alt">Log out</button>
        </form>
      </header>
      {cleared && (
        <p role="status" className="px-pop flex flex-wrap items-center gap-4 border-4 border-ink bg-[#ffdf85] p-4 text-ink shadow-[6px_6px_0_#d5cbee]">
          <span className="px-title text-lg">Level clear!</span> {cleared.title} · +{cleared.points}
        </p>
      )}
      {query.welcome && (
        <p role="status" className="px-pop border-4 border-ink bg-[#ffdf85] p-4 text-ink">
          Team created! Now each teammate scans your team QR code below to add their name and email.
        </p>
      )}
      <TeamCard teamId={team.id} open={!started || !!end || !!query.welcome} ended={!!end} />
      <details className="px-panel p-4">
        <summary className="px-title cursor-pointer text-lg">Rules</summary>
        <div className="mt-4"><Rules format={flagFormat()} /></div>
      </details>
      {started && (
        <p className={`border-4 px-4 py-3 ${end ? "border-rose" : "border-line"}`}>
          {end ? `Contest stopped at ${ist(end)} IST. Flags are no longer accepted.` : `Started ${ist(started)} IST`} · <Clock seconds={seconds} running={!end} />
        </p>
      )}
      {!started && (
        <div className="px-panel flex flex-col items-center gap-4 p-8 text-center">
          <meta httpEquiv="refresh" content="10" />
          <Mascot className="px-bob" />
          <p className="px-title text-lg text-grape">Waiting for the host</p>
          <p className="text-muted">The contest has not started yet. Levels appear here when it starts. This page checks every 10 seconds.</p>
        </div>
      )}
      {started && <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => (
          <section key={cat} className="flex flex-col gap-4">
            <h2 className={`px-title flex items-center gap-3 text-lg ${CATEGORY_COLOR[cat]}`}>
              <span aria-hidden className="size-4 bg-current" />{cat}
            </h2>
            {CHALLENGES.filter((c) => c.category === cat).map((c) => {
              const done = solved.has(c.id);
              return (
                <Link
                  key={c.id}
                  href={`/challenges/${c.id}`}
                  className={`px-panel flex flex-col gap-1 p-4 hover:border-grape active:translate-x-1 active:translate-y-1 ${done ? "border-leaf" : ""}`}
                >
                  <span className="px-title text-lg">{c.title}</span>
                  <span className={done ? "text-leaf" : "text-muted"}>{done ? "✓ Clear · " : ""}{c.points} points</span>
                </Link>
              );
            })}
          </section>
        ))}
      </div>}
    </main>
  );
}

export const instant = false;
