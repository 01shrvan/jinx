import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.NEON_DATABASE_URL ?? process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is missing");

const isHosted = Boolean(process.env.VERCEL);
const store = globalThis as unknown as { jinxSql?: postgres.Sql };
export const client =
  store.jinxSql ??
  postgres(url, {
    max: isHosted ? 5 : 10,
    idle_timeout: isHosted ? 10 : undefined,
    prepare: false,
    onnotice: () => {},
  });
if (process.env.NODE_ENV !== "production") store.jinxSql = client;

export const db = drizzle(client, { schema });
export { schema };
