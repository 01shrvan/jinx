import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { AiService } from "../lib/ai-services";

const time = (name: string) => timestamp(name, { withTimezone: true });

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: time("created_at").notNull().defaultNow(),
  updatedAt: time("updated_at").notNull().defaultNow(),
});

export const aiKeys = pgTable("ai_keys", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  service: text("service").$type<AiService>().notNull(),
  model: text("model"),
  sealed: text("sealed").notNull(),
  ending: text("ending").notNull(),
  createdAt: time("created_at").notNull().defaultNow(),
});

export const testers = pgTable("testers", {
  email: text("email").primaryKey(),
  createdAt: time("created_at").notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: time("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: time("created_at").notNull().defaultNow(),
    updatedAt: time("updated_at").notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: time("access_token_expires_at"),
    refreshTokenExpiresAt: time("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: time("created_at").notNull().defaultNow(),
    updatedAt: time("updated_at").notNull().defaultNow(),
  },
  (t) => [index("account_user").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: time("expires_at").notNull(),
    createdAt: time("created_at").notNull().defaultNow(),
    updatedAt: time("updated_at").notNull().defaultNow(),
  },
  (t) => [index("verification_identifier").on(t.identifier)],
);

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: customType<{ data: number; driverData: string }>({
    dataType: () => "bigint",
    fromDriver: Number,
  })("last_request").notNull(),
});

export const ideas = pgTable(
  "ideas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    visitor: text("visitor"),
    addressHash: text("address_hash"),
    text: text("text").notNull(),
    saved: boolean("saved").notNull().default(false),
    watching: boolean("watching").notNull().default(false),
    nextCheckAt: time("next_check_at"),
    createdAt: time("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("ideas_user").on(t.userId, t.createdAt),
    index("ideas_visitor").on(t.visitor, t.createdAt),
    index("ideas_due")
      .on(t.nextCheckAt)
      .where(sql`${t.watching}`),
  ],
);

export type CheckStatus = "queued" | "running" | "done" | "failed";
export type Match = "same" | "part" | "other";
export type SiteState = "opening" | "open" | "shut" | "gone";
export type Need = { id: number; text: string; core: boolean };
export type Proof = { need: number; quote: string; url?: string };
export type Complaint = {
  rival: string;
  quote: string;
  source: string;
  url: string;
};

export const checks = pgTable(
  "checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ideaId: uuid("idea_id")
      .notNull()
      .references(() => ideas.id, { onDelete: "cascade" }),
    status: text("status").$type<CheckStatus>().notNull().default("queued"),
    reason: text("reason")
      .$type<"asked" | "watch">()
      .notNull()
      .default("asked"),
    attempts: integer("attempts").notNull().default(0),
    leaseUntil: time("lease_until"),
    worker: text("worker"),
    job: text("job"),
    needs: jsonb("needs").$type<Need[]>(),
    verdict: text("verdict"),
    gap: text("gap"),
    complaints: jsonb("complaints").$type<Complaint[]>(),
    error: text("error"),
    seconds: integer("seconds"),
    shareToken: text("share_token").unique(),
    sharedAt: time("shared_at"),
    createdAt: time("created_at").notNull().defaultNow(),
    startedAt: time("started_at"),
    finishedAt: time("finished_at"),
  },
  (t) => [
    index("checks_idea").on(t.ideaId, t.createdAt),
    index("checks_queue").on(t.status, t.createdAt),
  ],
);

export const sites = pgTable(
  "sites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    checkId: uuid("check_id")
      .notNull()
      .references(() => checks.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    key: text("key").notNull(),
    host: text("host").notNull(),
    url: text("url").notNull(),
    name: text("name").notNull(),
    source: text("source").notNull(),
    state: text("state").$type<SiteState>().notNull().default("opening"),
    note: text("note"),
    screenshot: text("screenshot"),
    match: text("match").$type<Match>(),
    why: text("why"),
    proofs: jsonb("proofs").$type<Proof[]>(),
  },
  (t) => [
    uniqueIndex("sites_check_key").on(t.checkId, t.key),
    uniqueIndex("sites_check_position").on(t.checkId, t.position),
    index("sites_screenshot").on(t.screenshot),
  ],
);

export const events = pgTable(
  "events",
  {
    seq: bigserial("seq", { mode: "number" }).primaryKey(),
    checkId: uuid("check_id")
      .notNull()
      .references(() => checks.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    data: jsonb("data").$type<Record<string, unknown>>().notNull(),
    at: time("at").notNull().defaultNow(),
  },
  (t) => [index("events_check").on(t.checkId, t.seq)],
);

export const alerts = pgTable(
  "alerts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ideaId: uuid("idea_id")
      .notNull()
      .references(() => ideas.id, { onDelete: "cascade" }),
    checkId: uuid("check_id")
      .notNull()
      .references(() => checks.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    name: text("name").notNull(),
    url: text("url").notNull(),
    quote: text("quote"),
    emailedAt: time("emailed_at"),
    seenAt: time("seen_at"),
    createdAt: time("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("alerts_idea_key").on(t.ideaId, t.key)],
);

export const removals = pgTable(
  "removals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    host: text("host").notNull(),
    email: text("email").notNull(),
    message: text("message").notNull(),
    addressHash: text("address_hash"),
    state: text("state")
      .$type<"open" | "hidden" | "declined">()
      .notNull()
      .default("open"),
    createdAt: time("created_at").notNull().defaultNow(),
  },
  (t) => [index("removals_host").on(t.host)],
);

export const uses = pgTable(
  "uses",
  {
    checkId: uuid("check_id").primaryKey(),
    userId: text("user_id"),
    visitor: text("visitor"),
    addressHash: text("address_hash"),
    createdAt: time("created_at").notNull().defaultNow(),
  },
  (t) => [index("uses_time").on(t.createdAt)],
);
