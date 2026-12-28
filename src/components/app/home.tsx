import { Backdrop } from "@/components/theme/backdrop";
import type { Allowance } from "@/lib/allowance";
import { Composer } from "./composer";

export function Home({
  typed,
  allowance,
}: {
  typed: string;
  allowance: Allowance;
}) {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 pt-28 pb-[16vh]">
      <Backdrop />
      <div className="relative flex w-full arrive flex-col items-center">
        <h1 className="mb-7 text-center text-[28px] leading-tight font-medium tracking-tight text-balance md:text-[40px]">
          What do you want to build?
        </h1>
        <Composer key={typed} typed={typed} allowance={allowance} />
      </div>
    </main>
  );
}
