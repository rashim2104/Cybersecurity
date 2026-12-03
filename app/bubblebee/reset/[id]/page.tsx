import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { ResetForm } from "./reset-form";

export default async function ResetPassword({ params }: PageProps<"/bubblebee/reset/[id]">) {
  const { id } = await params;
  const [team] = await sql<{ name: string }[]>`select name from teams where id::text = ${id}`;
  if (!team) notFound();
  return (
    <main className="pixel mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-16">
      <Link href="/bubblebee" className="px-btn px-btn-alt">← Leaderboard</Link>
      <h1 className="px-logo text-xl text-grape">Reset password</h1>
      <ResetForm id={id} name={team.name} />
    </main>
  );
}

export const instant = false;
