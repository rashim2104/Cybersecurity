import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CATEGORY_COLOR, challenge, MAX_EXITS } from "@/lib/challenges";
import { contest } from "@/lib/contest";
import { flagFormat } from "@/lib/flags";
import { requireTeam, solvedIds } from "@/lib/session";
import { Challenge } from "./challenge";
import { FlagForm } from "./flag-form";
import { Fullscreen } from "./fullscreen";
import { Hint } from "./hint";

export default async function ChallengePage({ params }: PageProps<"/challenges/[id]">) {
  const ch = challenge(Number((await params).id));
  if (!ch) notFound();
  const team = await requireTeam();
  const [{ start, end }, ids] = await Promise.all([contest(), solvedIds(team.id)]);
  if (!start) redirect("/challenges");
  const solved = ids.has(ch.id);

  const body = (
    <>
      <section className="px-panel p-4 sm:p-6">
        <Challenge id={ch.id} />
      </section>
      {solved ? <p className="px-title text-lg text-leaf">✓ Level clear</p> : <FlagForm id={ch.id} placeholder={flagFormat()} />}
      <Hint id={ch.id} text={ch.hint} />
    </>
  );

  return (
    <main className="pixel mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12">
      <Link href="/challenges" className="px-btn px-btn-alt">← All challenges</Link>
      <header className="flex flex-col gap-2">
        <p className={`px-title text-lg ${CATEGORY_COLOR[ch.category]}`}>{ch.category.toUpperCase()} · {ch.points} PTS</p>
        <h1 className="px-logo text-xl text-grape sm:text-3xl">{ch.title}</h1>
        <p className="text-muted">{ch.description}</p>
      </header>
      {ch.fullscreen && !solved && !end ? <Fullscreen key={ch.id} id={ch.id} max={MAX_EXITS}>{body}</Fullscreen> : body}
    </main>
  );
}

export const instant = false;
