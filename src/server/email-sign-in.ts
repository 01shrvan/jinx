import type { BetterAuthOptions } from "better-auth";
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api";
import { BRAND } from "@/lib/brand";
import { isCatSeed } from "@/lib/cat-seed";
import { CONFIRM_LINK } from "@/lib/next-path";
import type { Mail } from "@/lib/mail";
import { hasEmailInside, isStrongPassword } from "@/lib/password";

const PASSWORD_PATHS = [
  "/sign-up/email",
  "/change-password",
  "/reset-password",
];

function refuse(code: string, message: string): never {
  throw new APIError("BAD_REQUEST", { code, message });
}

async function findEmail(
  ctx: Parameters<typeof getSessionFromCtx>[0],
): Promise<string> {
  const { email, token } = ctx.body ?? {};
  if (email) return String(email);
  if (!token) return (await getSessionFromCtx(ctx))?.user.email ?? "";

  const { internalAdapter } = ctx.context;
  const link = await internalAdapter.findVerificationValue(
    `reset-password:${token}`,
  );
  const user = link && (await internalAdapter.findUserById(link.value));
  return user?.email ?? "";
}

function readEmailInLink(token: string): string | null {
  try {
    const [, body = ""] = token.split(".");
    return JSON.parse(Buffer.from(body, "base64url").toString()).email ?? null;
  } catch {
    return null;
  }
}

const refuseBadInput = createAuthMiddleware(async (ctx) => {
  const { path, body } = ctx;

  if (path === "/verify-email") {
    const { token = "", callbackURL = "/welcome" } = ctx.query ?? {};
    const email = readEmailInLink(token);
    const session = email && (await getSessionFromCtx(ctx));
    if (email && !session) {
      const link = `${CONFIRM_LINK}?${new URLSearchParams({ token, callbackURL })}`;
      throw ctx.redirect(`/sign-in?${new URLSearchParams({ next: link })}`);
    }
    if (session && session.user.email !== email) {
      throw ctx.redirect("/sign-in?expired=true");
    }
  }

  if (path === "/update-user") {
    const { name, image } = body ?? {};
    const isGoodName =
      typeof name === "string" && name.trim() !== "" && name.length <= 40;
    if (name !== undefined && !isGoodName) {
      refuse("NAME_NOT_ALLOWED", "That name can't be used");
    }
    if (image !== undefined && !isCatSeed(image)) {
      refuse("IMAGE_NOT_ALLOWED", "That picture can't be used");
    }
  }

  if (path === "/delete-user" && !body?.password) {
    const session = await getSessionFromCtx(ctx);
    const login =
      session &&
      (await ctx.context.internalAdapter.findCredentialAccount(
        session.user.id,
      ));
    if (login) refuse("PASSWORD_NEEDED", "Password is needed");
  }

  if (PASSWORD_PATHS.includes(path)) {
    const password = String(body?.newPassword ?? body?.password ?? "");
    if (!isStrongPassword(password)) {
      refuse("PASSWORD_TOO_WEAK", "Password is too weak");
    }
    if (hasEmailInside(password, await findEmail(ctx))) {
      refuse("PASSWORD_HAS_EMAIL", "Password contains the email");
    }
  }
});

export function emailSignIn(send: (mail: Mail) => Promise<void>) {
  return {
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: ({ user, url }) =>
        send({
          to: user.email,
          subject: `${BRAND} | set a new password`,
          letter: {
            title: "Set a new password",
            intro: "Someone asked to change the password for your account.",
            button: { label: "Set a new password", url },
            note: "This works for one hour. If it wasn't you, ignore this email and nothing changes.",
          },
        }),
    },
    hooks: { before: refuseBadInput },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: ({ user, url }) =>
        send({
          to: user.email,
          subject: `${BRAND} | confirm your email`,
          letter: {
            title: "Confirm your email",
            intro: "One tap and your account is ready.",
            button: { label: "Confirm my email", url },
            note: "This works for one hour. If it wasn't you, you can ignore this email.",
          },
        }),
    },
  } satisfies Pick<
    BetterAuthOptions,
    "emailAndPassword" | "emailVerification" | "hooks"
  >;
}
