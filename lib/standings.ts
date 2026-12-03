import { challenge } from "./challenges";
import { sql } from "./db";

/** Highest score first; on a tie, the team whose last solve came first; then the team that registered first. */
export function rankTeams<T extends { solves: Record<string, string>; created_at: Date }>(rows: T[]) {
  return rows
    .map((r) => {
      const ids = Object.keys(r.solves).map(Number);
      const score = ids.reduce((s, id) => s + (challenge(id)?.points ?? 0), 0);
      const last = ids.length ? Math.max(...Object.values(r.solves).map((d) => new Date(d).getTime())) : Infinity;
      return { ...r, score, last };
    })
    .sort((a, b) => b.score - a.score || a.last - b.last || a.created_at.getTime() - b.created_at.getTime());
}

/** The same order as the organizer leaderboard, for every non-blocked team. */
export async function standings() {
  const rows = await sql<{ id: string; name: string; created_at: Date; solves: Record<string, string> }[]>`
    select t.id, t.name, t.created_at,
      coalesce(jsonb_object_agg(e.level, e.at) filter (where e.kind = 'solve'), '{}') as solves
    from teams t left join events e on e.team_id = t.id
    group by t.id`;
  return rankTeams(rows);
}
