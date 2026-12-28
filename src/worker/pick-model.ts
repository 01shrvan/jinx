import { and, eq, sql } from "drizzle-orm";
import { db } from "../db";
import { aiKeys, ideas, testers, user } from "../db/schema";
import type { Model } from "../engine/model";
import { KeyProblem } from "../engine/model/key-problem";
import { createKeyModel } from "../engine/model/own-key";
import { unseal } from "../lib/seal";

export async function pickModel(ideaId: string): Promise<Model> {
  const [owner] = await db
    .select({
      id: user.id,
      service: aiKeys.service,
      model: aiKeys.model,
      sealed: aiKeys.sealed,
    })
    .from(ideas)
    .innerJoin(user, eq(user.id, ideas.userId))
    .innerJoin(aiKeys, eq(aiKeys.userId, user.id))
    .innerJoin(
      testers,
      sql`${testers.email} in (lower(${user.email}), 'everyone')`,
    )
    .where(and(eq(ideas.id, ideaId), eq(user.emailVerified, true)))
    .limit(1);

  if (!owner) throw new KeyProblem("missing");
  const key = unseal(owner.sealed, owner.id);
  return createKeyModel(owner.service, key, owner.model);
}
