import { CopyGuard } from "../copy-guard";
import Link from "next/link";

export default function ChirpyLayout({ children }: LayoutProps<"/social">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white text-zinc-900">
      <header className="border-b border-zinc-200">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <Link href="/social" className="text-lg font-bold tracking-tight">chirpy 🐦</Link>
          <form action="/social" className="flex">
            <input name="q" placeholder="Search users" aria-label="Search users" className="w-40 rounded-full border border-zinc-300 px-3 py-1 text-sm outline-none focus:border-zinc-900" />
          </form>
        </div>
      </header>
      <div className="mx-auto w-full max-w-xl px-4 py-6"><CopyGuard>{children}</CopyGuard></div>
    </div>
  );
}
