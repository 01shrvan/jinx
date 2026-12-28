import "server-only";

import { eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { aiKeys } from "@/db/schema";
import type { AiService } from "@/lib/ai-services";

export type SavedKey = { service: AiService; ending: string };

export const findSavedKey = cache(
  async (userId: string | undefined): Promise<SavedKey | null> => {
    if (!userId) return null;
    const [saved] = await db
      .select({ service: aiKeys.service, ending: aiKeys.ending })
      .from(aiKeys)
      .where(eq(aiKeys.userId, userId));
    return saved ?? null;
  },
);
