import Link from "next/link";
import { redirect } from "next/navigation";
import { CATEGORIES, CHALLENGES, TOTAL_POINTS } from "@/lib/challenges";
import { flagFormat } from "@/lib/flags";
import { currentPlayer } from "@/lib/players";
import { getTeam } from "@/lib/session";
import { Mascot } from "./mascot";
import { Rules } from "./rules";

export default async function Home() {
  if (await getTeam()) redirect("/challenges");
  const me = await currentPlayer();
  return (
    <main className="pixel mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-4 py-12">
      <Mascot className="px-bob" />
      <h1 className="px-logo text-center text-3xl text-grape sm:text-5xl">Hexa Quest</h1>
      <p className="text-center text-muted">
        {CHALLENGES.length} levels · {TOTAL_POINTS} points
        <br />
        {CATEGORIES.join(" · ")}
      </p>
      {me && (
        <p className="border-4 border-leaf bg-panel p-4 text-center">
          You are registered as <b>{me.name}</b>. <Link href={`/m/${me.memory_key}`} className="px-link">Open your page</Link>
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-4">
        <Link href="/register" className="px-btn">Press start: scan in</Link>
        <Link href="/login" className="px-btn px-btn-alt">Continue: log in</Link>
      </div>
      <section className="px-panel flex w-full flex-col gap-4 p-4 sm:p-6">
        <h2 className="px-title text-lg text-grape">How to play</h2>
        <Rules format={flagFormat()} />
      </section>
    </main>
  );
}

export const instant = false;
