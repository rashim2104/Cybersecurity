import { isAdmin } from "@/lib/contest";
import { sql } from "@/lib/db";

const cell = (v: unknown) => {
  const s = String(v ?? "");
  // quote, and stop spreadsheet formula injection
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

/** Every registered participant, for certificates and follow-up mail. Basic auth like the rest of /bubblebee. */
export async function GET(req: Request) {
  if (!isAdmin(req.headers.get("authorization"))) return new Response("Auth required", { status: 401 });
  const rows = await sql<{ team: string; name: string; email: string; captain: boolean; at: Date }[]>`
    select t.name as team, p.name, p.email, p.captain, p.created_at as at
    from players p join teams t on t.id = p.team_id order by t.created_at, p.captain desc, p.created_at`;
  const csv = [
    "team,name,email,role,registered_at",
    ...rows.map((r) => [r.team, r.name, r.email, r.captain ? "registered the team" : "teammate", r.at.toISOString()].map(cell).join(",")),
  ].join("\n");
  return new Response(csv + "\n", {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="participants.csv"' },
  });
}
