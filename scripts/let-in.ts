import { asc, inArray } from "drizzle-orm";
import { client, db } from "../src/db";
import { testers } from "../src/db/schema";

const words = process.argv.slice(2).map((word) => word.trim().toLowerCase());
const isLeaving = words.includes("--remove");
const emails = words.filter((word) => !word.startsWith("--"));
const wrong = emails.filter(
  (email) => email !== "everyone" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
);

try {
  if (wrong.length > 0) {
    console.log(`Not an email: ${wrong.join(", ")}`);
  } else if (emails.length > 0 && isLeaving) {
    await db.delete(testers).where(inArray(testers.email, emails));
  } else if (emails.length > 0) {
    await db
      .insert(testers)
      .values(emails.map((email) => ({ email })))
      .onConflictDoNothing();
  }
  const list = await db.select().from(testers).orderBy(asc(testers.createdAt));
  console.log(`${list.length} let in`);
  for (const { email } of list) console.log(`  ${email}`);
} catch (error) {
  const reason = String((error as Error).cause ?? error);
  const isNotReady = /ECONNREFUSED|does not exist/.test(reason);
  console.log(isNotReady ? "Start Jinx with pnpm live first." : reason);
  process.exitCode = 1;
}
await client.end();
