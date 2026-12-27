import { SittingCat } from "@/components/common/cat";
import { Bubble, Burst, SlantedPair } from "@/components/common/comic";

export function JinxStrip({ idea, others }: { idea: string; others: string }) {
  return (
    <div className="relative mt-14">
      <SlantedPair
        leftColor="var(--moss-pale)"
        rightColor="var(--straw-pale)"
        left={
          <div className="flex h-full min-h-[430px] flex-col justify-between p-6 pb-0 md:p-8 md:pb-0">
            <div className="max-w-[380px]">
              <Bubble>What if there was {idea}?</Bubble>
            </div>
            <div className="flex items-end gap-4">
              <SittingCat mood="working" className="h-52 shrink-0 md:h-60" />
              <p className="pb-6 text-graphite">You, today</p>
            </div>
          </div>
        }
        right={
          <div className="flex h-full min-h-[430px] flex-col items-end justify-between p-6 pb-0 max-md:pt-20 md:p-8 md:pb-0">
            <div className="max-w-[380px]">
              <Bubble flipped>What if there was {idea}?</Bubble>
            </div>
            <div className="flex items-end gap-4">
              <p className="max-w-[16ch] pb-6 text-right text-graphite">
                {others}, already
              </p>
              <SittingCat
                mood="done"
                className="h-52 shrink-0 -scale-x-100 md:h-60"
              />
            </div>
          </div>
        }
      />
      <div className="absolute top-[calc(50%-20px)] left-1/2 -translate-x-1/2 -translate-y-1/2 max-md:left-[72%] md:top-1/2">
        <Burst>Jinx!</Burst>
      </div>
    </div>
  );
}
