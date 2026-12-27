import { CatMark } from "@/components/common/cat";
import { Link } from "@/components/common/link";
import { BRAND } from "@/lib/brand";
import { DotCat } from "./dot-cat";
import { Reasons } from "./reasons";

export function SignInFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-ink text-sheet lg:grid-cols-[1.05fr_1fr]">
      <section className="flex flex-col p-5">
        <Link
          href="/"
          className="flex items-center gap-2 self-start font-poster text-2xl font-semibold"
        >
          <CatMark className="size-7" /> {BRAND}
        </Link>
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          {children}
        </div>
      </section>
      <section className="m-3 flex flex-col overflow-hidden rounded-2xl border border-sheet/12 night max-lg:hidden">
        <div className="relative min-h-0 flex-1">
          <DotCat className="absolute inset-0 size-full" />
        </div>
        <div className="px-12 pt-6 pb-12 xl:px-16">
          <Reasons />
        </div>
      </section>
    </main>
  );
}
