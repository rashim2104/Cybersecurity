import { redirect } from "next/navigation";
import { cleanCode } from "@/lib/players";

// The "type the team code" form on /register lands here.
export default async function JoinByCode({ searchParams }: PageProps<"/join">) {
  const code = cleanCode(String((await searchParams).code ?? ""));
  redirect(code.length === 6 ? `/join/${code}` : "/register");
}

export const instant = false;
