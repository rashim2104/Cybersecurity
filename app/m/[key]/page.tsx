import Link from "next/link";
import { notFound } from "next/navigation";
import { EVENT_NAME, ordinal } from "@/lib/memories";
import { memoriesFor } from "@/lib/memories-data";
import { playerByKey } from "@/lib/players";
import { getTeam } from "@/lib/session";
import { Mascot } from "../../mascot";
import { MemoriesPanel } from "./memories";

/** One person's page: live team progress during the contest, memories + LinkedIn post after it. No login: the link is the key. */
export default async function MyPage({ params, searchParams }: PageProps<"/m/[key]">) {
  const player = await playerByKey((await params).key);
  if (!player) notFound();
  const [m, team, { joined }] = await Promise.all([memoriesFor(player), getTeam(), searchParams]);
  const playingHere = team?.id === player.team_id;
  const done = m.levels.filter((l) => l.solved).length;

  return (
    <main className="pixel mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-10">
      <header className="flex items-center gap-4">
        <Mascot size={64} />
        <div className="min-w-0">
          <p className="px-logo text-base text-grape">{EVENT_NAME}</p>
          <h1 className="px-title text-2xl">Hi, {player.name}</h1>
          <p className="text-muted">Team {m.team.name}{player.captain ? " · captain" : ""}</p>
        </div>
      </header>

      {joined && !m.ended && (
        <p role="status" className="px-pop border-4 border-ink bg-[#ffdf85] p-4">
          You&apos;re in! Bookmark this page or keep this tab: your memories and LinkedIn post appear here after the contest.
        </p>
      )}

      {!m.ended && (
        <section className="px-panel flex flex-col gap-3 p-4">
          <meta httpEquiv="refresh" content="20" />
          <h2 className="px-title text-lg text-grape">{m.started ? "Contest is live" : "Waiting for the host to start"}</h2>
          <p className="text-muted">
            {playingHere
              ? "Your team plays on this phone."
              : `Your team plays on the captain's phone${m.team.members[0] ? ` (${m.team.members[0]})` : ""}. Sit together and solve as a team: use this phone for search, notes and online decoders.`}
          </p>
          {playingHere && <Link href="/challenges" className="px-btn">Go to the challenges</Link>}
          {m.started && (
            <p>
              Score <b className="text-grape tabular-nums">{m.score}</b> / {m.total} · {done}/{m.levels.length} levels clear
              {m.rank ? ` · ${ordinal(m.rank)} of ${m.teamCount}` : ""}
            </p>
          )}
          <p className="text-base text-muted">Players: {m.team.members.join(", ")}. This page refreshes every 20 seconds.</p>
        </section>
      )}

      {m.ended ? (
        <MemoriesPanel m={m} />
      ) : (
        <section className="px-panel flex flex-col gap-2 p-4">
          <h2 className="px-title text-lg">Your memories</h2>
          <p className="text-muted">
            When the host stops the contest, this page unlocks your certificate card, your team&apos;s scorecard and a LinkedIn post
            written for you, ready to download and share.
          </p>
        </section>
      )}
    </main>
  );
}

export const instant = false;
