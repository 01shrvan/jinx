import { HEAD, LEFT_EYE, RIGHT_EYE } from "@/components/common/cat";
import { drawSittingCat } from "./cat";
import {
  type Ctx,
  drawGlow,
  fillShape,
  fillSky,
  type Paint,
  random,
  range,
  type Shades,
  type Size,
} from "./shapes";

const SIGNS = [
  { x: 0.9, y: 0.16, wide: 0.035, tall: 0.34, shade: "bright" },
  { x: 0.8, y: 0.1, wide: 0.05, tall: 0.1, shade: "light" },
  { x: 0.17, y: 0.6, wide: 0.045, tall: 0.09, shade: "bright" },
] as const;

const PUDDLES = [
  { x: 0.12, shade: "light" },
  { x: 0.5, shade: "light" },
  { x: 0.68, shade: "bright" },
  { x: 0.9, shade: "bright" },
] as const;

function drawWalls(
  ctx: Ctx,
  { width, height }: Size,
  shades: Shades,
  side: -1 | 1,
) {
  const flip = (x: number) => width * (side === -1 ? x : 1 - x);
  for (const [inner, top, color] of [
    [0.33, 0.24, shades.mid],
    [0.25, 0.06, shades.deep],
    [0.13, -0.1, shades.dark],
  ] as const) {
    ctx.fillStyle = color;
    fillShape(ctx, [
      [flip(0), height * (top - 0.18)],
      [flip(inner), height * top],
      [flip(inner), height * 0.78],
      [flip(0), height],
    ]);
  }

  ctx.save();
  ctx.fillStyle = shades.light;
  for (const index of range(34)) {
    if (random(index + side * 60) < 0.45) continue;
    ctx.globalAlpha = 0.35 + random(index + 5) * 0.5;
    const y = height * (0.14 + Math.floor(index / 4) * 0.075);
    ctx.fillRect(flip(0.145 + (index % 4) * 0.026), y, 3, 4);
  }
  ctx.restore();
}

function drawSigns(
  ctx: Ctx,
  { width, height }: Size,
  shades: Shades,
  seconds: number,
) {
  ctx.save();
  ctx.lineWidth = 2;
  ctx.shadowBlur = 8;
  for (const { x, y, wide, tall, shade } of SIGNS) {
    ctx.strokeStyle = shades[shade];
    ctx.fillStyle = shades[shade];
    ctx.shadowColor = shades.light;
    ctx.strokeRect(width * x, height * y, width * wide, height * tall);
    for (const row of range(Math.max(1, Math.round(tall / 0.08)))) {
      ctx.fillRect(
        width * (x + wide * 0.28),
        height * (y + 0.025 + row * 0.08),
        width * wide * 0.45,
        height * 0.03,
      );
    }
  }

  ctx.globalAlpha = Math.sin(seconds * 9) > 0.93 ? 0.35 : 1;
  ctx.strokeStyle = shades.light;
  ctx.shadowColor = shades.light;
  ctx.translate(width * 0.05, height * 0.18);
  ctx.scale(height * 0.0046, height * 0.0046);
  ctx.stroke(new Path2D(HEAD));
  ctx.stroke(new Path2D(LEFT_EYE + RIGHT_EYE));
  ctx.restore();
}

function drawRain(
  ctx: Ctx,
  { width, height }: Size,
  color: string,
  seconds: number,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  for (const index of range(120)) {
    const speed = 1.1 + random(index) * 0.7;
    const y = ((random(index + 30) + seconds * speed) % 1.1) * height;
    const x = random(index + 80) * width * 1.1 - y * 0.12;
    ctx.globalAlpha = 0.14 + random(index + 7) * 0.24;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 1.5, y + 11);
    ctx.stroke();
  }
  ctx.restore();
}

export const alley: Paint = (ctx, size, shades, seconds) => {
  const { width, height } = size;
  fillSky(ctx, size, [
    [0, shades.dark],
    [0.55, shades.deep],
    [0.78, shades.mid],
    [1, shades.dark],
  ]);
  drawGlow(
    ctx,
    { x: width / 2, y: height * 0.8, radius: height * 0.55 },
    shades.light,
    0.45,
  );
  drawWalls(ctx, size, shades, -1);
  drawWalls(ctx, size, shades, 1);
  drawSigns(ctx, size, shades, seconds);

  for (const { x, shade } of PUDDLES) {
    const shimmer = Math.sin(seconds * 2 + x * 20) * 0.08;
    const puddle = { x: width * x, y: height * 0.94, radius: height * 0.18 };
    drawGlow(ctx, puddle, shades[shade], 0.4 + shimmer);
  }

  const near = { x: width * 0.2, ground: height * 0.97, height: height * 0.34 };
  const far = { x: width * 0.83, ground: height * 0.92, height: height * 0.2 };
  drawSittingCat(ctx, near, shades.dark, shades.bright, seconds);
  drawSittingCat(ctx, far, shades.dark, shades.light, seconds + 2);
  drawRain(ctx, size, shades.bright, seconds);
};
