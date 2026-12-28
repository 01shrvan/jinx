import "server-only";

import { eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { aiKeys } from "@/db/schema";
import { type AiService, findModel } from "@/lib/ai-services";

export type SavedKey = {
  service: AiService;
  model: string;
  ending: string;
};

export const findSavedKey = cache(
  async (userId: string | undefined): Promise<SavedKey | null> => {
    if (!userId) return null;
    const [saved] = await db
      .select({
        service: aiKeys.service,
        model: aiKeys.model,
        ending: aiKeys.ending,
      })
      .from(aiKeys)
      .where(eq(aiKeys.userId, userId));
    if (!saved) return null;
    return { ...saved, model: findModel(saved.service, saved.model).id };
  },
);
