import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is missing");

const store = globalThis as unknown as { jinxSql?: postgres.Sql };
export const client =
  store.jinxSql ??
  postgres(url, { max: 10, prepare: false, onnotice: () => {} });
if (process.env.NODE_ENV !== "production") store.jinxSql = client;

export const db = drizzle(client, { schema });
export { schema };
