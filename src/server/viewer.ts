import "server-only";

import { randomUUID } from "node:crypto";
import { and, eq, isNull, or, sql, type SQL } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { db } from "@/db";
import { ideas } from "@/db/schema";
import { auth } from "./auth";

const VISITOR_COOKIE = "jinx_visitor";
const ONE_YEAR = 60 * 60 * 24 * 365;

export type Viewer = {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  } | null;
  visitor: string | null;
};

async function readVisitor(): Promise<string | null> {
  const value = (await cookies()).get(VISITOR_COOKIE)?.value;
  return z.uuid().safeParse(value).data ?? null;
}

export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

export const getViewer = cache(async (): Promise<Viewer> => {
  const session = await getSession();
  if (session && !session.user.emailVerified) redirect("/confirm");
  return { user: session?.user ?? null, visitor: await readVisitor() };
});

export async function ensureVisitor(): Promise<string> {
  const existing = await readVisitor();
  if (existing) return existing;

  const visitor = randomUUID();
  (await cookies()).set(VISITOR_COOKIE, visitor, {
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
