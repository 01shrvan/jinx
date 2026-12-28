import { KeyStep } from "@/components/account/key-step";
import { WaitStep } from "@/components/account/wait-step";
import { Backdrop } from "@/components/theme/backdrop";
import type { AiService } from "@/lib/ai-services";
import type { Allowance } from "@/lib/allowance";
import { Composer } from "./composer";

export function Home({
  typed,
  allowance,
  email,
  keyService,
}: {
  typed: string;
  allowance: Allowance;
  email?: string;
  keyService?: AiService;
}) {
  const { closed } = allowance;
  const title =
    closed === "wait"
      ? "You're not in yet"
      : closed === "key"
        ? "Add your AI key to start"
        : "What do you want to build?";

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 pt-28 pb-[16vh]">
      <Backdrop />
      <div className="relative flex w-full arrive flex-col items-center">
        <h1 className="mb-7 text-center text-[28px] leading-tight font-medium tracking-tight text-balance md:text-[40px]">
          {title}
        </h1>
        {closed === "wait" && email ? (
          <WaitStep email={email} />
        ) : closed === "key" ? (
          <KeyStep idea={typed} />
        ) : (
          <Composer
            key={typed}
            typed={typed}
            allowance={allowance}
            signedIn={email !== undefined}
            keyService={keyService}
          />
        )}
      </div>
    </main>
  );
}
