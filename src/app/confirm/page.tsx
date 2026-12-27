import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckEmail } from "@/components/account/check-email";
import { SignInFrame } from "@/components/account/sign-in-frame";
import { findLocalLink } from "@/lib/mail";
import { safeNextPath } from "@/lib/next-path";
import { getSession } from "@/server/viewer";

export const metadata: Metadata = {
  title: "Check your email",
  robots: { index: false },
};

export default async function ConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const nextPath = safeNextPath((await searchParams).next);
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if (session.user.emailVerified) redirect(nextPath);

  return (
    <SignInFrame>
      <CheckEmail
        email={session.user.email}
        callbackURL={`/welcome?next=${encodeURIComponent(nextPath)}`}
        localLink={await findLocalLink(session.user.email)}
      />
    </SignInFrame>
  );
}
