import { redirect } from "next/navigation";
import { getTeam } from "@/lib/session";
import { Mascot } from "../mascot";
import { TeamForm } from "../team-form";

export default async function Register() {
  if (await getTeam()) redirect("/challenges");
  return (
    <main className="pixel mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-16">
      <Mascot size={96} />
      <h1 className="px-logo text-xl text-grape">Register your team</h1>
      <TeamForm mode="register" />
    </main>
  );
}

export const instant = false;
