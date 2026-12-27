import { Link } from "@/components/common/link";
import { PeekingCat } from "@/components/common/cat";
import { CatPattern } from "@/components/common/cat-pattern";

export function PrivacySection() {
  return (
    <section className="relative mt-40 bg-ink text-sheet">
      <PeekingCat className="absolute bottom-full left-[12%] h-20" />
      <CatPattern />
      <div className="relative mx-auto grid max-w-[1180px] items-end gap-8 px-5 py-20 md:grid-cols-[1.2fr_1fr] md:py-28">
        <h2 className="font-poster text-4xl leading-tight font-medium tracking-[-0.02em] text-balance md:text-6xl">
          Your idea stays private
        </h2>
        <div className="text-lg leading-relaxed text-sheet/75">
          <p>
            Nobody else can open a check unless you turn on its link. To run
            one, we send the idea to an AI model and search the web for it. You
            can delete it whenever you like.
          </p>
          <Link
            href="/privacy"
            className="mt-5 inline-block text-sheet underline decoration-sheet/40 underline-offset-4 transition-colors hover:decoration-sheet"
          >
            Read the privacy page
          </Link>
        </div>
      </div>
    </section>
  );
}
