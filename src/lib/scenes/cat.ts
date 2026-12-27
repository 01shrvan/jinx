import { BODY, HEAD, LEFT_EYE, RIGHT_EYE, TAIL } from "@/components/common/cat";
import type { Ctx } from "./shapes";

export function drawEyes(
  ctx: Ctx,
  color: string,
  pupil: string,
  seconds: number,
) {
  const isBlinking = seconds % 5 < 0.18;
  const look = Math.sin(seconds * 0.7) * 2.4;
  ctx.save();
  ctx.translate(0, 34);
  ctx.scale(1, isBlinking ? 0.1 : 1);
  ctx.translate(0, -34);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(LEFT_EYE + RIGHT_EYE));
  ctx.fillStyle = pupil;
  for (const x of [22.5, 42]) {
    ctx.beginPath();
    ctx.ellipse(x + look, 34, 1.7, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSittingCat(
  ctx: Ctx,
  cat: { x: number; ground: number; height: number },
  color: string,
  eyes: string,
  seconds: number,
) {
  const scale = cat.height / 190;
  ctx.save();
  ctx.translate(cat.x - 84 * scale, cat.ground - 190 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.save();
  ctx.translate(108, 176);
  ctx.rotate(Math.sin(seconds * 1.4) * 0.09);
  ctx.translate(-108, -176);
  ctx.stroke(new Path2D(TAIL));
  ctx.restore();

  ctx.fill(new Path2D(BODY));
  ctx.translate(20, 0);
  ctx.scale(1.75, 1.75);
  ctx.fill(new Path2D(HEAD));
  drawEyes(ctx, eyes, color, seconds);
  ctx.restore();
}
