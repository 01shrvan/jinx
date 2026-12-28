import type { Metadata } from "next";
import { AskForReset } from "@/components/account/ask-for-reset";
import { NewPassword } from "@/components/account/new-password";
import { SignInFrame } from "@/components/account/sign-in-frame";
import { savesMailLocally } from "@/lib/mail";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false },
};

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[]; error?: string }>;
}) {
  const { token, error } = await searchParams;

  return (
    <SignInFrame>
      {typeof token === "string" ? (
        <NewPassword token={token} />
      ) : (
        <AskForReset
          hasExpired={error !== undefined}
          isSavedLocally={savesMailLocally()}
        />
      )}
    </SignInFrame>
  );
}
