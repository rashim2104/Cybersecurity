import Link from "next/link";
import { redirect } from "next/navigation";
import { currentPlayer } from "@/lib/players";
import { getTeam } from "@/lib/session";
import { Mascot } from "../mascot";
import { TeamForm } from "../team-form";

export default async function Register() {
  if (await getTeam()) redirect("/challenges");
  const me = await currentPlayer();
  return (
    <main className="pixel mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <Mascot size={96} />
      <h1 className="px-logo text-xl text-grape">Join Hexa Quest</h1>
      {me && (
        <p className="border-4 border-leaf bg-panel p-4">
          You are registered as <b>{me.name}</b>. <Link href={`/m/${me.memory_key}`} className="px-link">Open your page</Link>
        </p>
      )}
      <section className="px-panel flex flex-col gap-3 p-4 sm:p-6">
        <h2 className="px-title text-lg">Joining a team?</h2>
        <p className="text-base text-muted">Scan the QR code on your captain&apos;s phone, or type the 6-letter team code.</p>
        <form action="/join" className="flex gap-2">
          <input
            name="code"
            required
            minLength={6}
            maxLength={7}
            autoCapitalize="characters"
            autoComplete="off"
            placeholder="ABC123"
            aria-label="Team code"
            className="px-input w-full flex-1 uppercase tracking-widest"
          />
          <button className="px-btn">Join</button>
        </form>
      </section>
      <h2 className="px-title text-lg">Or create a new team (captain)</h2>
      <TeamForm mode="register" />
    </main>
  );
}

export const instant = false;
