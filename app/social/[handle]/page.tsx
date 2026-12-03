import { notFound } from "next/navigation";
import { HANDLE, POSTS, PROFILE } from "@/lib/level4";
import { requireTeam } from "@/lib/session";
import { CloseFriends } from "../close-friends";
import { PostCard } from "../post";

export default async function Profile({ params }: PageProps<"/social/[handle]">) {
  await requireTeam();
  if ((await params).handle !== HANDLE) notFound();
  return (
    <main className="flex flex-col gap-6">
      <header className="flex items-center gap-4">
        <div className="flex size-16 items-center justify-center rounded-full bg-amber-100 text-3xl">☕</div>
        <div className="flex flex-col gap-1">
          <h1 className="font-semibold">@{PROFILE.handle} <span className="font-normal text-zinc-500">· {PROFILE.name}</span></h1>
          <p className="text-xs text-zinc-500">{POSTS.length} posts · {PROFILE.followers} followers · {PROFILE.following} following</p>
          <p className="text-sm">{PROFILE.bio}</p>
        </div>
      </header>
      <CloseFriends handle={HANDLE} />
      <div>{POSTS.map((p) => <PostCard key={p.id} post={p} handle={HANDLE} />)}</div>
    </main>
  );
}

export const instant = false;
