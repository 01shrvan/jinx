import "server-only";

import { randomUUID } from "node:crypto";
import { and, eq, isNull, or, sql, type SQL } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import { ideas } from "@/db/schema";
import { auth } from "./auth";

const VISITOR_COOKIE = "jinx_visitor";
const ONE_YEAR = 60 * 60 * 24 * 365;

export type Viewer = {
  user: { id: string; name: string; email: string } | null;
  visitor: string | null;
};

export const getViewer = cache(async (): Promise<Viewer> => {
  const session = await auth.api.getSession({ headers: await headers() });
  const visitor = (await cookies()).get(VISITOR_COOKIE)?.value ?? null;
  return { user: session?.user ?? null, visitor };
});

export async function ensureVisitor(): Promise<string> {
  const store = await cookies();
  const existing = store.get(VISITOR_COOKIE)?.value;
  if (existing) return existing;

  const visitor = randomUUID();
  store.set(VISITOR_COOKIE, visitor, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR,
    path: "/",
  });
  return visitor;
}

export function ownedBy({ user, visitor }: Viewer): SQL {
  const owners = [
    user ? eq(ideas.userId, user.id) : undefined,
    visitor ? and(eq(ideas.visitor, visitor), isNull(ideas.userId)) : undefined,
  ].filter((owner) => owner !== undefined);
  return or(...owners) ?? sql`false`;
}

export async function claimIdeas({ user, visitor }: Viewer) {
  if (!user || !visitor) return;
  await db
    .update(ideas)
    .set({ userId: user.id })
    .where(and(eq(ideas.visitor, visitor), isNull(ideas.userId)));
}
