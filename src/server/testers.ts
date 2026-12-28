import "server-only";

import { inArray } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { testers } from "@/db/schema";

export const isLetIn = cache(async (email: string): Promise<boolean> => {
  const found = await db
    .select({ email: testers.email })
    .from(testers)
    .where(inArray(testers.email, [email.toLowerCase(), "everyone"]));
  return found.length > 0;
});
