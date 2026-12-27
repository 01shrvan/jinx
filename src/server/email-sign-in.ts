import type { BetterAuthOptions } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { BRAND } from "@/lib/brand";
import type { Mail } from "@/lib/mail";
import { hasEmailInside, isStrongPassword } from "@/lib/password";

const PASSWORD_PATHS = [
  "/sign-up/email",
  "/change-password",
  "/reset-password",
];

const refuseWeakPasswords = createAuthMiddleware(async ({ path, body }) => {
  if (!PASSWORD_PATHS.includes(path)) return;
  const password = String(body?.newPassword ?? body?.password ?? "");
  if (!isStrongPassword(password)) {
    throw new APIError("BAD_REQUEST", {
      code: "PASSWORD_TOO_WEAK",
      message: "Password is too weak",
    });
  }
  if (hasEmailInside(password, String(body?.email ?? ""))) {
    throw new APIError("BAD_REQUEST", {
      code: "PASSWORD_HAS_EMAIL",
      message: "Password contains the email",
    });
  }
});

export function emailSignIn(send: (mail: Mail) => Promise<void>) {
  return {
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
    hooks: { before: refuseWeakPasswords },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: ({ user, url }) =>
        send({
          to: user.email,
          subject: `${BRAND} | confirm your email`,
          text: `Open this link to confirm your email:\n\n${url}\n\nIt works for one hour. If this wasn't you, you can ignore this.`,
        }),
    },
  } satisfies Pick<
    BetterAuthOptions,
    "emailAndPassword" | "emailVerification" | "hooks"
  >;
}
