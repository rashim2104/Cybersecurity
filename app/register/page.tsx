import { redirect } from "next/navigation";
import { getTeam } from "@/lib/session";
import { Mascot } from "../mascot";
import { TeamForm } from "../team-form";

export default async function Register() {
  if (await getTeam()) redirect("/challenges");
  return (
    <main className="pixel mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-12">
      <Mascot size={88} />
      <div>
        <p className="px-kicker">&gt; new_team.sh</p>
        <h1 className="px-logo text-2xl text-grape">Register your team</h1>
        <p className="mt-2 text-muted">One person per team fills this in, on the phone your team will play on.</p>
      </div>
      <TeamForm mode="register" />
    </main>
  );
}

export const instant = false;
