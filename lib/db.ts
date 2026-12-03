import postgres from "postgres";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL missing");

export const sql = postgres(process.env.DATABASE_URL, { max: 5 });
