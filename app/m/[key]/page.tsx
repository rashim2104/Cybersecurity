import Link from "next/link";
import { notFound } from "next/navigation";
import { contest } from "@/lib/contest";
import { EVENT_NAME } from "@/lib/memories";
import { memoriesFor } from "@/lib/memories-data";
import { roster, teamByMemoryKey } from "@/lib/players";
import { Mascot } from "../../mascot";
import { MemoriesPanel } from "./memories";

/** The team's memories QR lands here: pick your name, then download YOUR certificate, scorecard and LinkedIn post. */
export default async function TeamMemories({ params, searchParams }: PageProps<"/m/[key]">) {
  const { key } = await params;
  const team = await teamByMemoryKey(key);
  if (!team) notFound();
  const who = String((await searchParams).who ?? "");
  const [people, { start, end }] = await Promise.all([roster(team.id), contest()]);
  const ended = !!(start && end);
  const me = people.find((p) => p.id === who);
  const m = ended && me ? await memoriesFor(team.id, me.id) : null;

  return (
    <main className="pixel mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-10">
      <header className="flex items-center gap-4">
        <Mascot size={64} />
        <div className="min-w-0">
          <p className="px-kicker">{EVENT_NAME} · memories</p>
          <h1 className="px-logo text-xl text-grape">{me ? `Hi, ${me.name}` : team.name}</h1>
          {me && <p className="text-muted">Team {team.name}</p>}
        </div>
      </header>

      {!ended ? (
        <section className="px-panel flex flex-col gap-2 p-4">
          <meta httpEquiv="refresh" content="30" />
          <h2 className="px-title text-lg text-grape">Locked until the contest ends</h2>
          <p className="text-muted">Keep this page open: it unlocks when the host stops the contest (checks every 30 seconds).</p>
        </section>
      ) : m ? (
        <>
          <MemoriesPanel m={m} />
          <Link href={`/m/${key}`} className="px-link w-fit">← Not {me!.name}? Pick another name</Link>
        </>
      ) : (
        <section className="flex flex-col gap-4">
          <p className="px-kicker">&gt; whoami</p>
          <h2 className="px-title text-xl">Tap your name</h2>
          <ul className="grid gap-3">
            {people.map((p) => (
              <li key={p.id}>
                <Link href={`/m/${key}?who=${p.id}`} className="px-panel px-hover flex items-center justify-between p-4">
                  <span className="px-title text-lg">{p.name}</span>
                  <span aria-hidden className="text-grape">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">Your name missing or misspelt? Ask the person who registered your team — they can fix it before the contest ends, or ask an organizer.</p>
        </section>
      )}
    </main>
  );
}

export const instant = false;
