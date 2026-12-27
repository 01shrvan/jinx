import type { BetterAuthOptions } from "better-auth";
import { BRAND } from "@/lib/brand";
import type { Mail } from "@/lib/mail";

export function emailSignIn(send: (mail: Mail) => Promise<void>) {
  return {
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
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
  } satisfies Pick<BetterAuthOptions, "emailAndPassword" | "emailVerification">;
}
