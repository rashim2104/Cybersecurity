import { CHALLENGES } from "./challenges";
import { contest } from "./contest";
import { sql } from "./db";
import type { Memories } from "./memories";
import { roster } from "./players";
import { standings } from "./standings";

const hms = (s: number) =>
  `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Everything one person's memories show. Built from the same solve events as the organizer leaderboard. */
export async function memoriesFor(teamId: string, playerId: string | null): Promise<(Memories & { ended: boolean; started: boolean }) | null> {
  const [{ start, end }, table, people, [team], events] = await Promise.all([
    contest(),
    standings(),
    roster(teamId),
    sql<{ name: string; created_at: Date }[]>`select name, created_at from teams where id = ${teamId}`,
    sql<{ level: number; kind: string; at: Date }[]>`
      select level, kind, at from events where team_id = ${teamId} and kind in ('solve', 'hint')`,
  ]);
  const player = people.find((p) => p.id === playerId) ?? people[0];
  if (!player) return null;
  const solves = new Map(events.filter((e) => e.kind === "solve").map((e) => [e.level, e.at]));
  const from = start ?? team?.created_at ?? new Date();
  const idx = table.findIndex((t) => t.id === teamId);
  return {
    started: !!start,
    ended: !!(start && end),
    date: (start ?? new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }),
    player: { name: player.name, captain: player.captain },
    team: { name: team?.name ?? "", members: people.map((p) => p.name) },
    rank: idx >= 0 ? idx + 1 : null,
    teamCount: table.length,
    score: idx >= 0 ? table[idx].score : 0,
    total: CHALLENGES.reduce((s, c) => s + c.points, 0),
    levels: CHALLENGES.map((c) => {
      const at = solves.get(c.id);
      return {
        id: c.id,
        title: c.title,
        category: c.category,
        points: c.points,
        solved: !!at,
        time: at ? hms(Math.max(0, (at.getTime() - from.getTime()) / 1000)) : null,
      };
    }),
    hints: events.filter((e) => e.kind === "hint").length,
    duration: start ? hms(((end ?? new Date()).getTime() - start.getTime()) / 1000) : null,
  };
}
