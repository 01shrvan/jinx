"use server";

import { randomBytes } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { alerts, checks, ideas, removals, sites } from "@/db/schema";
import { canStartChecks } from "@/lib/open-to";
import { deleteScreenshots } from "@/lib/screenshots";
import { findOwnCheck } from "./checks";
import { findLimit, hasAskedTooOften, hashAddress, recordUse } from "./limits";
import { ensureVisitor, getViewer, ownedBy } from "./viewer";

export type FormResult = {
  error?: string;
  path?: string;
  typed?: Record<string, string>;
};

function typedIn(form: FormData): Record<string, string> {
  return Object.fromEntries(
    [...form].filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === "string" && !entry[0].startsWith("$"),
    ),
  );
}

const ideaSchema = z
  .string()
  .trim()
  .min(12, "Say a little more about what it does.")
  .max(400, "Keep it under 400 letters.");
const idSchema = z.uuid();

const NOT_OPEN =
  "Jinx is only open to a few people for now. Please come back soon.";

export async function startCheck(
  _previous: FormResult,
  form: FormData,
): Promise<FormResult> {
  const parsed = ideaSchema.safeParse(form.get("idea"));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message, typed: typedIn(form) };
  }

  const visitor = await ensureVisitor();
  const { user } = await getViewer();
  if (!canStartChecks(user?.email)) {
    return { error: NOT_OPEN, typed: typedIn(form) };
  }
  const addressHash = await hashAddress();

  const result = await db.transaction(async (tx) => {
    const limit = await findLimit(tx, { user, visitor }, addressHash);
    if (limit) return { error: limit };

    const [idea] = await tx
      .insert(ideas)
      .values({ text: parsed.data, userId: user?.id, visitor, addressHash })
      .returning({ id: ideas.id });
    if (!idea) return { error: "That didn't save. Please try again." };

    const [check] = await tx
      .insert(checks)
      .values({ ideaId: idea.id })
      .returning({ id: checks.id });
    if (!check) return { error: "That didn't save. Please try again." };
    await recordUse(tx, check.id, { user, visitor }, addressHash);
    return { checkId: check.id };
  });

  if (!("checkId" in result)) {
    return { ...result, typed: typedIn(form) };
  }
  revalidatePath("/ideas", "layout");
  return { path: `/check/${result.checkId}` };
}

export async function checkAgain(ideaId: string): Promise<FormResult> {
  const viewer = await getViewer();
  if (!canStartChecks(viewer.user?.email)) return { error: NOT_OPEN };
  const addressHash = await hashAddress();
  const id = idSchema.parse(ideaId);

  const result = await db.transaction(async (tx) => {
    const [idea] = await tx
      .select({ id: ideas.id })
      .from(ideas)
      .where(and(eq(ideas.id, id), ownedBy(viewer)));
    if (!idea) return { error: "We couldn't find that idea." };

    const limit = await findLimit(tx, viewer, addressHash);
    if (limit) return { error: limit };

    const [check] = await tx
      .insert(checks)
      .values({ ideaId: idea.id })
      .returning({ id: checks.id });
    if (!check) return { error: "That didn't save. Please try again." };
    await recordUse(tx, check.id, viewer, addressHash);
    return { checkId: check.id };
  });

  if (!("checkId" in result)) return result;
  revalidatePath("/ideas", "layout");
  return { path: `/check/${result.checkId}` };
}

export async function setSaved(ideaId: string, saved: boolean) {
  const viewer = await getViewer();
  if (!viewer.user) return { error: "Sign in to save ideas." };
  await db
    .update(ideas)
    .set({ saved, userId: viewer.user.id })
    .where(and(eq(ideas.id, idSchema.parse(ideaId)), ownedBy(viewer)));
  revalidatePath("/ideas", "layout");
  return {};
}

export async function setWatching(ideaId: string, watching: boolean) {
  const viewer = await getViewer();
  if (!viewer.user) return { error: "Sign in to get alerts." };
  await db
    .update(ideas)
    .set({
      watching,
      userId: viewer.user.id,
      nextCheckAt: watching ? sql`now() + interval '7 days'` : null,
      ...(watching ? { saved: true } : {}),
    })
    .where(and(eq(ideas.id, idSchema.parse(ideaId)), ownedBy(viewer)));
  revalidatePath("/ideas", "layout");
  return {};
}

export async function deleteIdea(ideaId: string) {
  const own = and(
    eq(ideas.id, idSchema.parse(ideaId)),
    ownedBy(await getViewer()),
  );
  const pictures = await db
    .select({ id: sites.screenshot })
    .from(sites)
    .innerJoin(checks, eq(checks.id, sites.checkId))
    .innerJoin(ideas, eq(ideas.id, checks.ideaId))
    .where(own);
  await db.delete(ideas).where(own);
  await deleteScreenshots(pictures.flatMap((picture) => picture.id ?? []));
  revalidatePath("/ideas", "layout");
}

export async function setShared(
  checkId: string,
  shared: boolean,
): Promise<{ token?: string; error?: string }> {
  const own = await findOwnCheck(idSchema.parse(checkId), await getViewer());
  if (!own || own.check.status !== "done") {
    return { error: "Only a finished check can be shared." };
  }

  const token = shared
    ? (own.check.shareToken ?? randomBytes(9).toString("base64url"))
    : null;
  await db
    .update(checks)
    .set({ shareToken: token, sharedAt: shared ? new Date() : null })
    .where(eq(checks.id, own.check.id));
  return { token: token ?? undefined };
}

export async function markAlertsSeen() {
  const viewer = await getViewer();
  const own = db.select({ id: ideas.id }).from(ideas).where(ownedBy(viewer));
  await db
    .update(alerts)
    .set({ seenAt: new Date() })
    .where(inArray(alerts.ideaId, own));
  revalidatePath("/ideas", "layout");
}

const removalSchema = z.object({
  host: z
    .string()
    .trim()
    .toLowerCase()
    .transform((value) =>
      value
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .replace(/\/.*$/, ""),
    )
    .pipe(
      z
        .string()
        .regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, "Type a site like example.com."),
    ),
  email: z.email("Type an email we can reply to."),
  message: z.string().trim().min(5, "Tell us what to remove.").max(1000),
});

export async function askForRemoval(
  _previous: FormResult,
  form: FormData,
): Promise<FormResult> {
  const parsed = removalSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message, typed: typedIn(form) };
  }
  const addressHash = await hashAddress();
  if (await hasAskedTooOften(addressHash, parsed.data.email)) {
    return {
      error: "You've sent a few of these today. We'll get to them first.",
      typed: typedIn(form),
    };
  }
  await db.insert(removals).values({ ...parsed.data, addressHash });
  redirect("/removal?sent=true");
}
