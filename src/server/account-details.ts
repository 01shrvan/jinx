import "server-only";

import { headers } from "next/headers";
import { describeDevice } from "@/lib/device";
import { findSavedKey } from "./ai-keys";
import { auth } from "./auth";
import { getAllowance } from "./limits";
import { getSession, getViewer } from "./viewer";

const formatDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
}).format;

const LOGIN_NAMES: Record<string, string> = {
  google: "Google",
  github: "GitHub",
};

export async function loadAccount() {
  const viewer = await getViewer();
  const current = await getSession();
  if (!viewer.user || !current) return null;

  const options = { headers: await headers() };
  const [sessions, logins, allowance, savedKey] = await Promise.all([
    auth.api.listSessions(options),
    auth.api.listUserAccounts(options),
    getAllowance(viewer),
    findSavedKey(viewer.user.id),
  ]);

  return {
    user: viewer.user,
    joined: formatDate(current.user.createdAt),
    allowance,
    savedKey,
    hasPassword: logins.some(({ providerId }) => providerId === "credential"),
    logins: logins.flatMap(({ providerId }) => LOGIN_NAMES[providerId] ?? []),
    devices: sessions
      .map(({ id, userAgent, createdAt }) => ({
        id,
        name: describeDevice(userAgent),
        since: formatDate(createdAt),
        isThisOne: id === current.session.id,
      }))
      .sort((a, b) => Number(b.isThisOne) - Number(a.isThisOne)),
  };
}

export type AccountDetails = NonNullable<
  Awaited<ReturnType<typeof loadAccount>>
>;
