import Link from "next/link";
import { redirect } from "next/navigation";
import { currentPlayer, MAX_TEAM, teamByCode } from "@/lib/players";
import { Mascot } from "../../mascot";
import { JoinForm } from "../../team-form";

export default async function Join({ params }: PageProps<"/join/[code]">) {
  const { code } = await params;
  const [team, me] = await Promise.all([teamByCode(code), currentPlayer()]);
  if (me && team && me.team_id === team.id) redirect(`/m/${me.memory_key}`);
  return (
    <main className="pixel mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <Mascot size={96} />
      <h1 className="px-logo text-xl text-grape">Join your team</h1>
      {!team ? (
        <p role="alert" className="border-4 border-rose bg-panel p-4">
          No team has the code <b className="font-mono">{code.toUpperCase()}</b>. Check the code on your captain&apos;s phone, or{" "}
          <Link href="/register" className="px-link">go back</Link>.
        </p>
      ) : (
        <>
          {team.members >= MAX_TEAM && (
            <p role="alert" className="border-4 border-rose bg-panel p-4">
              Team <b>{team.name}</b> is full ({MAX_TEAM} players). Only players already in it can sign in again here, with the same email.
            </p>
          )}
          <JoinForm code={team.join_code} team={team.name} />
        </>
      )}
    </main>
  );
}

export const instant = false;
