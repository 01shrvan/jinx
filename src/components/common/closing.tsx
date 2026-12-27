import { SittingCat } from "./cat";
import { IdeaForm } from "./idea-form";
import { LookAround } from "./look-around";

export function Closing({ title }: { title: string }) {
  return (
    <LookAround className="relative overflow-hidden border-t-2 border-ink bg-moss-pale">
      <div className="absolute inset-0 speed-lines text-moss/15" />
      <section className="relative mx-auto grid max-w-[1180px] grid-cols-1 items-end gap-x-10 px-5 pt-20 md:grid-cols-[1fr_260px] md:pt-28">
        <div className="min-w-0 pb-14 md:pb-24">
          <h2 className="font-poster text-5xl leading-[1.02] font-semibold tracking-[-0.03em] text-balance md:text-7xl">
            {title}
          </h2>
          <IdeaForm className="mt-10 max-w-[660px] [&>p]:text-left" />
        </div>
        <SittingCat mood="watching" className="h-64 justify-self-end md:h-80" />
      </section>
    </LookAround>
  );
}
