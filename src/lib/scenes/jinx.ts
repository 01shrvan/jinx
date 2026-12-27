import { HEAD } from "@/components/common/cat";
import { drawEyes } from "./cat";
import {
  drawGlow,
  fillOval,
  fillShape,
  type Paint,
  type Point,
  random,
  range,
} from "./shapes";

export const jinx: Paint = (ctx, { width, height }, shades, seconds) => {
  const center: Point = [width / 2, height * 0.74];
  const reach = Math.hypot(width, height);
  const edge = (angle: number): Point => [
    center[0] + Math.cos(angle) * reach,
    center[1] + Math.sin(angle) * reach,
  ];

  ctx.fillStyle = shades.dark;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = shades.deep;
  for (const index of range(26)) {
    const angle = (index / 26) * Math.PI * 2 + seconds * 0.012;
    const spread = 0.05 + random(index) * 0.07;
    fillShape(ctx, [center, edge(angle - spread), edge(angle + spread)]);
  }
  drawGlow(
    ctx,
    { x: width / 2, y: height, radius: height * 0.72 },
    shades.mid,
    0.9,
  );

  const scale = height * 0.0125;
  const bob = Math.sin(seconds * 1.1) * height * 0.006;
  ctx.save();
  ctx.translate(width / 2 - 32 * scale, height - 38 * scale + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = shades.dark;
  ctx.fill(new Path2D(HEAD));
  drawEyes(ctx, shades.mid, shades.dark, seconds);
  ctx.restore();

  ctx.fillStyle = shades.dark;
  for (const side of [-1, 1]) {
    const x = width / 2 + side * 38 * scale;
    fillOval(ctx, x, height, 6.5 * scale, 8 * scale);
  }
};
