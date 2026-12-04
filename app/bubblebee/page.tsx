import Link from "next/link";
import { CHALLENGES, challenge } from "@/lib/challenges";
import { rankTeams } from "@/lib/standings";
import { contest, ist } from "@/lib/contest";
import { sql } from "@/lib/db";
import { AutoRefresh } from "./auto-refresh";
import { Clock } from "../clock";
import { deleteTeam, resetContest, setBlocked, startContest, stopContest } from "./actions";

type Row = {
  id: string;
  blocked: boolean;
  name: string;
  created_at: Date;
  solves: Record<string, string>;
  wrong: number;
  hints: number[];
  chats: number;
  exits: number;
  players: string[];
};

type Attempt = { name: string; level: number; detail: string; at: Date };

function elapsed(from: Date, to: string) {
  const s = Math.max(0, Math.round((new Date(to).getTime() - from.getTime()) / 1000));
  return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default async function Admin() {
  const { start, end, seconds } = await contest();
  const raw = await sql<Row[]>`
    select t.id, t.blocked, t.name, t.created_at,
      coalesce(jsonb_object_agg(e.level, e.at) filter (where e.kind = 'solve'), '{}') as solves,
      (count(*) filter (where e.kind = 'wrong'))::int as wrong,
      coalesce(array_agg(e.level order by e.level) filter (where e.kind = 'hint'), '{}') as hints,
      (count(*) filter (where e.kind = 'chat'))::int as chats,
      (count(*) filter (where e.kind = 'exit'))::int as exits,
      (select coalesce(json_agg(p.name order by p.captain desc, p.created_at), '[]') from players p where p.team_id = t.id) as players
    from teams t left join events e on e.team_id = t.id
    group by t.id`;

  const rows = rankTeams(raw);

  const attempts = await sql<Attempt[]>`
    select t.name, e.level, e.detail, e.at from events e join teams t on t.id = e.team_id
    where e.kind = 'wrong' order by e.at desc limit 40`;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10">
      <AutoRefresh seconds={15} />
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="px-logo text-xl text-grape">Leaderboard</h1>
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-xs text-muted">{rows.length} teams · {rows.reduce((s, r) => s + r.players.length, 0)} players · auto-refresh 15s · solve times = since {start ? "contest start" : "registration"}</p>
          <a href="/bubblebee/screen" target="_blank" className="px-btn">Projector QR</a>
          <a href="/bubblebee/participants.csv" className="px-btn px-btn-alt">Participants CSV</a>
          <a href="/bubblebee/demo" target="_blank" className="px-btn px-btn-gold">Open demo level</a>
        </div>
      </header>

      <form className={`pixel px-panel flex flex-wrap items-center gap-6 p-5 ${!start ? "border-gold" : end ? "border-rose" : "border-leaf"}`}>
        <div className="flex flex-col gap-1">
          <p className="px-title text-lg">{!start ? "Not started" : end ? "Stopped" : "Live"}</p>
          <p className="text-base text-muted">
            {start ? `Started ${ist(start)} IST` : "Teams can log in, but cannot see challenges."}
            {end && ` · Stopped ${ist(end)} IST`}
          </p>
        </div>
        {start && <p className="text-3xl"><Clock key={seconds} seconds={seconds} running={!end} /></p>}
        <div className="ml-auto flex items-center gap-4">
          {start && (
            <details className="text-base text-muted">
              <summary className="cursor-pointer">Reset clock</summary>
              <button formAction={resetContest} className="px-btn px-btn-alt mt-2">Yes, reset to not started</button>
            </details>
          )}
          {start && !end ? (
            <button formAction={stopContest} className="px-btn px-btn-rose">Stop contest</button>
          ) : (
            <button formAction={startContest} className="px-btn">{end ? "Resume contest" : "Start contest"}</button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-left text-xs text-muted">
            <tr className="border-b border-line">
              <th className="py-2 pr-3">#</th>
              <th className="py-2 pr-3">Team</th>
              <th className="py-2 pr-3">Score</th>
              {CHALLENGES.map((c) => <th key={c.id} className="py-2 pr-3" title={`${c.category} · ${c.points}`}>{c.title}</th>)}
              <th className="py-2 pr-3">Wrong</th>
              <th className="py-2 pr-3">Hints</th>
              <th className="py-2 pr-3">Chats</th>
              <th className="py-2 pr-3" title="Total fullscreen exits, kept after an unblock">Exits</th>
              <th className="py-2">Access</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} className={`border-b border-well ${r.blocked ? "bg-rose/15" : ""}`}>
                <td className="py-2 pr-3 text-muted">{i + 1}</td>
                <td className="py-2 pr-3 font-medium">
                  {r.name}
                  <span className="block text-xs font-normal text-muted">{r.players.join(", ") || "no players yet"}</span>
                </td>
                <td className="py-2 pr-3 font-semibold text-leaf">{r.score}</td>
                {CHALLENGES.map((c) => (
                  <td key={c.id} className="py-2 pr-3 font-mono text-xs text-muted">
                    {r.solves[c.id] ? elapsed(start ?? r.created_at, r.solves[c.id]) : "—"}
                  </td>
                ))}
                <td className="py-2 pr-3">{r.wrong}</td>
                <td className="py-2 pr-3 font-mono text-xs text-muted">{r.hints.length ? r.hints.map((h) => challenge(h)?.title).join(", ") : "—"}</td>
                <td className="py-2 pr-3">{r.chats}</td>
                <td className="py-2 pr-3">{r.exits}</td>
                <td className="py-2">
                  <div className="flex flex-col items-start gap-2">
                  <form action={setBlocked.bind(null, r.id, !r.blocked)}>
                    <button
                      aria-label={`${r.blocked ? "Unblock" : "Block"} ${r.name}`}
                      className={`rounded-md border px-2 py-1 text-xs ${r.blocked ? "border-leaf text-leaf" : "border-rose text-rose"}`}
                    >
                      {r.blocked ? "Unblock" : "Block"}
                    </button>
                  </form>
                  <Link href={`/bubblebee/reset/${r.id}`} title="Reset password" aria-label={`Reset password for ${r.name}`} className="rounded-md border border-line px-2 py-1 text-xs whitespace-nowrap">
                    Reset pw
                  </Link>
                  <details className="text-xs">
                    <summary className="cursor-pointer text-rose">Delete</summary>
                    <form action={deleteTeam.bind(null, r.id)} className="mt-1">
                      <button aria-label={`Delete ${r.name} and all its players, solves and chats`} className="rounded-md border border-rose bg-rose px-2 py-1 text-xs whitespace-nowrap text-white">
                        Yes, delete team
                      </button>
                    </form>
                  </details>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="py-6 text-sm text-muted">No teams yet.</p>}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Recent wrong attempts</h2>
        <ul className="flex flex-col gap-1 font-mono text-xs">
          {attempts.map((a, i) => (
            <li key={i} className="flex gap-3 text-muted">
              <span className="w-16 shrink-0 text-muted">{a.at.toLocaleTimeString("en-IN", { hour12: false, timeZone: "Asia/Kolkata" })}</span>
              <span className="w-32 shrink-0 truncate text-ink">{a.name}</span>
              <span className="w-24 shrink-0 truncate">{challenge(a.level)?.title}</span>
              <span className="break-all">{a.detail}</span>
            </li>
          ))}
          {!attempts.length && <li className="text-muted">None yet.</li>}
        </ul>
      </section>
    </main>
  );
}

export const instant = false;
