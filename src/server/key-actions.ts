"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { aiKeys } from "@/db/schema";
import { testKey } from "@/engine/model/own-key";
import { AI_SERVICES } from "@/lib/ai-services";
import { createTryLimit } from "@/lib/try-limit";
import { seal } from "@/lib/seal";
import { isLetIn } from "./testers";
import { getViewer } from "./viewer";

const keySchema = z.object({
  service: z.enum(["gemini", "groq", "claude", "openai"]),
  key: z
    .string()
    .trim()
    .regex(/^[\x21-\x7e]{20,400}$/),
});

const canTry = createTryLimit(10, 10 * 60_000);

export async function saveAiKey(
  service: string,
  key: string,
): Promise<{ error?: string }> {
  const { user } = await getViewer();
  if (!user) return { error: "Sign in first, so the key stays with you." };

  if (!(await isLetIn(user.email))) {
    return { error: "Jinx is open to a few testers for now." };
  }

  const parsed = keySchema.safeParse({ service, key });
  if (!parsed.success) {
    return { error: "That doesn't look like a full key. Copy it once more." };
  }
  if (!canTry(user.id)) {
    return { error: "Too many tries. Wait ten minutes and try again." };
  }

  const { name } = AI_SERVICES[parsed.data.service];
  const answer = await testKey(parsed.data.service, parsed.data.key);
  if (answer === "refused") {
    return { error: `${name} didn't accept that key. Check it and try again.` };
  }
  if (answer === "unreachable") {
    return { error: `${name} isn't answering right now. Try again soon.` };
  }

  const saved = {
    service: parsed.data.service,
    sealed: seal(parsed.data.key, user.id),
    ending: parsed.data.key.slice(-4),
  };
  await db
    .insert(aiKeys)
    .values({ userId: user.id, ...saved })
    .onConflictDoUpdate({
      target: aiKeys.userId,
      set: { ...saved, createdAt: sql`now()` },
    });
  revalidatePath("/account");
  revalidatePath("/new");
  return {};
}

export async function removeAiKey(): Promise<{ error?: string }> {
  const { user } = await getViewer();
  if (!user) return { error: "Sign in first." };
  await db.delete(aiKeys).where(eq(aiKeys.userId, user.id));
  revalidatePath("/account");
  revalidatePath("/new");
  return {};
}
