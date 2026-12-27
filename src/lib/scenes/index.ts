import type { SceneName } from "@/lib/themes";
import { alley } from "./alley";
import { blossom } from "./blossom";
import { jinx } from "./jinx";
import { orbit } from "./orbit";
import { pines } from "./pines";
import { rooftop } from "./rooftop";
import { type Ctx, fade, type Paint, type Size } from "./shapes";
import { sunset } from "./sunset";

export { readShades } from "./shapes";

export const SCENES: Record<SceneName, Paint> = {
  jinx,
  rooftop,
  alley,
  sunset,
  blossom,
  pines,
  orbit,
};

export function clearMiddle(ctx: Ctx, { width, height }: Size, color: string) {
  ctx.save();
  ctx.translate(width / 2, height * 0.4);
  ctx.scale(width * 0.8, height * 0.42);
  const clearing = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  clearing.addColorStop(0, color);
  clearing.addColorStop(0.45, color);
  clearing.addColorStop(1, fade(ctx, color));
  ctx.fillStyle = clearing;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}
