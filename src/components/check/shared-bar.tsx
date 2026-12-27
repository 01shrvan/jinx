import { Ears, Eyes, Tail } from "@/components/common/cat-body";
import { Link } from "@/components/common/link";
import { LookAround } from "@/components/common/look-around";
import { BRAND } from "@/lib/brand";

export function SharedBar() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-6 z-40 flex justify-center px-3">
      <LookAround
        data-cat=""
        className="pointer-events-auto relative themed text-words sticker"
      >
        <Ears />
        <Tail />
        <nav className="relative flex h-14 items-center gap-8 rounded-full bg-ink pr-2 pl-4.5 text-[15px] whitespace-nowrap">
          <Link
            href="/"
            aria-label={`${BRAND} home`}
            className="flex items-center gap-3"
          >
            <Eyes />
            <span className="font-poster text-[22px] font-semibold tracking-[-0.02em]">
              {BRAND}
            </span>
          </Link>
          <Link
            href="/new"
            className="flex h-10 items-center rounded-full bg-spark px-4 font-medium text-on-spark transition duration-200 hover:opacity-85 active:scale-[0.97]"
          >
            Check your idea
          </Link>
        </nav>
      </LookAround>
    </header>
  );
}
