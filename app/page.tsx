import Link from "next/link";
import { redirect } from "next/navigation";
import { CATEGORIES, CHALLENGES, TOTAL_POINTS } from "@/lib/challenges";
import { flagFormat } from "@/lib/flags";
import { getTeam } from "@/lib/session";
import { Mascot } from "./mascot";
import { Rules } from "./rules";

export default async function Home() {
  if (await getTeam()) redirect("/challenges");
  return (
    <main className="pixel mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-4 py-12">
      <Mascot size={112} className="px-bob" />
      <div className="flex flex-col items-center gap-2">
        <p className="px-kicker px-cursor">&gt; initiating capture the flag</p>
        <h1 className="px-logo px-glitch text-center text-4xl text-grape sm:text-6xl">Hexa Quest</h1>
      </div>
      <p className="text-center text-muted">
        {CHALLENGES.length} levels · {TOTAL_POINTS} points
        <br />
        {CATEGORIES.join(" · ")}
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link href="/register" className="px-btn">Register team</Link>
        <Link href="/login" className="px-btn px-btn-alt">Log in</Link>
      </div>
      <p className="max-w-md text-center text-base text-muted">One person per team registers. After the contest, your whole team scans one QR code to download memories.</p>
      <section className="px-panel flex w-full flex-col gap-4 p-4 sm:p-6">
        <h2 className="px-title text-lg text-grape">How to play</h2>
        <Rules format={flagFormat()} />
      </section>
    </main>
  );
}

export const instant = false;
