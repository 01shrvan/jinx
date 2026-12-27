import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db, schema } from "@/db";
import { BRAND } from "@/lib/brand";

const { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET } = process.env;

export const hasGithubLogin = Boolean(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET);

export const auth = betterAuth({
  appName: BRAND,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 10 },
  socialProviders: hasGithubLogin
    ? {
        github: {
          clientId: GITHUB_CLIENT_ID ?? "",
          clientSecret: GITHUB_CLIENT_SECRET ?? "",
        },
      }
    : {},
  rateLimit: { enabled: true, storage: "database" },
  user: { deleteUser: { enabled: true } },
  plugins: [nextCookies()],
});
