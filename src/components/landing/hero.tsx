import { LyingCat } from "@/components/common/cat";
import { Burst } from "@/components/common/comic";
import { IdeaForm } from "@/components/common/idea-form";
import { LookAround } from "@/components/common/look-around";
import { BRAND } from "@/lib/brand";
import { DemoWindow } from "./demo-window";
import { SAME_COUNT } from "./recording";
import { SiteFan } from "./site-fan";
import { Sunlight } from "./sunlight";
import { Wordmark } from "./wordmark";

export function Hero() {
  return (
    <LookAround className="flex h-[calc(100svh-4rem)] min-h-[720px] flex-col">
      <section className="relative min-h-0 flex-1 overflow-hidden bg-moss">
        <Sunlight className="absolute inset-0 size-full" />
        <div className="absolute inset-0 speed-lines text-moss-deep/45" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 halftone [mask-image:linear-gradient(to_top,black,transparent)] text-ink/35" />
        <SiteFan />
        <div className="relative mx-auto flex max-w-[1000px] flex-col items-center px-5 pt-6 md:pt-7">
          <h1 className="text-center font-poster text-[28px] leading-tight font-medium tracking-[-0.02em] text-balance text-sheet md:text-[38px]">
            <span className="sr-only">{BRAND}. </span>
            Had an idea? See who said it first.
          </h1>
          <Wordmark className="-mt-[0.06em] text-[clamp(170px,min(23vw,36svh),350px)] md:-mt-[0.13em]" />
          <div className="relative -mt-6 w-full animate-in duration-1000 ease-settle slide-in-from-bottom-20 fade-in md:-mt-[clamp(44px,8svh,84px)]">
            <LyingCat className="absolute -right-2 bottom-[calc(100%-36px)] z-10 h-20 md:-right-12 md:bottom-[calc(100%-64px)] md:h-38" />
            <Burst className="absolute -top-24 -left-28 z-10 h-36 w-40 text-[17px] leading-[1.1] tracking-normal max-xl:hidden">
              {SAME_COUNT} already
              <br />
              made this
            </Burst>
            <DemoWindow />
          </div>
        </div>
      </section>
      <div className="border-y-2 border-ink bg-cream px-5 pt-7 pb-5">
        <IdeaForm id="idea" className="mx-auto max-w-[700px]" />
      </div>
    </LookAround>
  );
}
