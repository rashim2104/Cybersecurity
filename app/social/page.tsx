import { redirect } from "next/navigation";
import { HANDLE } from "@/lib/level4";
import { requireTeam } from "@/lib/session";

export default async function Search({ searchParams }: PageProps<"/social">) {
  await requireTeam();
  const raw = (await searchParams).q;
  const q = (typeof raw === "string" ? raw : "").trim().replace(/^@/, "").toLowerCase();
  if (q === HANDLE) redirect(`/social/${HANDLE}`);
  return (
    <p className="py-16 text-center text-sm text-zinc-500">
      {q ? <>No users found for “{q}”.</> : "Search for a user by their exact handle."}
    </p>
  );
}

export const instant = false;
