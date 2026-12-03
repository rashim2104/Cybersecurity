// Applies db/schema.sql. Run: bun run db:migrate (reads DATABASE_URL from .env.local)
import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { onnotice: () => {} });
await sql.file(`${import.meta.dir}/../db/schema.sql`);
await sql.end();
console.log("schema applied");
