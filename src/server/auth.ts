import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { haveIBeenPwned } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { ideas } from "@/db/schema";
import { BRAND } from "@/lib/brand";
import { findLocalHosts } from "@/lib/local-network";
import { sendMail } from "@/lib/mail";
import { emailSignIn } from "./email-sign-in";
import { removeIdeas } from "./remove-ideas";

const {
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
} = process.env;

const socialProviders = {
  ...(GOOGLE_CLIENT_ID &&
    GOOGLE_CLIENT_SECRET && {
      google: {
        clientId: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
      },
    }),
  ...(GITHUB_CLIENT_ID &&
    GITHUB_CLIENT_SECRET && {
      github: {
        clientId: GITHUB_CLIENT_ID,
        clientSecret: GITHUB_CLIENT_SECRET,
      },
    }),
};

export type SocialLogin = "google" | "github";

export const socialLogins = Object.keys(socialProviders) as SocialLogin[];

function pickBaseURL() {
  const address = process.env.BETTER_AUTH_URL;
  const localHosts = findLocalHosts();
  if (!address || localHosts.length === 0) return address;

  const { host, port } = new URL(address);
  return {
    allowedHosts: [host, ...localHosts.map((local) => `${local}:${port}`)],
    fallback: address,
    protocol: "http" as const,
  };
}

export const auth = betterAuth({
  appName: BRAND,
  baseURL: pickBaseURL(),
  database: drizzleAdapter(db, { provider: "pg", schema }),
  ...emailSignIn(sendMail),
  socialProviders,
  rateLimit: { enabled: true, storage: "database" },
  user: {
    deleteUser: {
      enabled: true,
      beforeDelete: ({ id }) => removeIdeas(eq(ideas.userId, id)),
    },
  },
  plugins: [haveIBeenPwned(), nextCookies()],
});
