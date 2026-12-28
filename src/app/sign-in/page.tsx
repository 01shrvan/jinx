import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/account/sign-in-form";
import { SignInFrame } from "@/components/account/sign-in-frame";
import { SocialButtons } from "@/components/account/social-buttons";
import { CONFIRM_LINK, safeNextPath } from "@/lib/next-path";
import { socialLogins } from "@/server/auth";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Jinx and see every idea you have checked.",
  robots: { index: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; expired?: string }>;
}) {
  const { next, expired } = await searchParams;
  const nextPath = safeNextPath(next);
  const { user } = await getViewer();
  if (user) redirect(nextPath);

  const notice = expired
    ? "That link has run out. Sign in to get a new one."
    : nextPath.startsWith(CONFIRM_LINK)
      ? "Sign in once to finish confirming your email."
      : null;
  return (
    <SignInFrame>
      <SignInForm nextPath={nextPath} notice={notice}>
        <SocialButtons logins={socialLogins} nextPath={nextPath} />
      </SignInForm>
    </SignInFrame>
  );
}
