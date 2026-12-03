import type { Post } from "@/lib/level4";

export function PostCard({ post, handle }: { post: Post; handle: string }) {
  return (
    <article className="flex flex-col gap-3 border-b border-zinc-200 py-5">
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span className="font-semibold text-zinc-900">@{handle}</span>
        <span>{post.pinned ? "📌 pinned · " : ""}{post.date}</span>
      </div>
      {post.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/social/img/${post.id}`} alt="" width={1000} height={800} className="w-full rounded-lg border border-zinc-200 bg-zinc-100" loading="lazy" />
      )}
      <p className="text-sm whitespace-pre-wrap break-all text-zinc-800">{post.caption}</p>
      {post.comments && (
        <ul className="flex flex-col gap-1 text-sm">
          {post.comments.map((c, i) => (
            <li key={i}>
              <span className="font-semibold text-zinc-900">@{c.by}</span> <span className="text-zinc-600">{c.text}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
