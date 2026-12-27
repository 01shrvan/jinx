import {
  type Ctx,
  drawGlow,
  drawStars,
  fillCircle,
  fillShape,
  fillSky,
  type Paint,
  random,
  range,
  type Size,
} from "./shapes";

const RIDGES = [
  { base: 0.66, tall: 0.09, gap: 5, shade: "light", alpha: 0.4 },
  { base: 0.74, tall: 0.14, gap: 8, shade: "mid", alpha: 0.85 },
  { base: 0.84, tall: 0.21, gap: 13, shade: "deep", alpha: 1 },
  { base: 1, tall: 0.36, gap: 24, shade: "dark", alpha: 1 },
] as const;

function drawPine(ctx: Ctx, x: number, ground: number, tall: number) {
  const layers = 5;
  for (const layer of range(layers)) {
    const top = ground - tall + (tall * layer * 0.8) / layers;
    const wide = tall * (0.07 + layer * 0.045);
    const drop = tall * 0.28;
    fillShape(ctx, [
      [x, top],
      [x + wide, top + drop],
      [x, top + drop * 0.82],
      [x - wide, top + drop],
    ]);
  }
  ctx.fillRect(x - tall * 0.015, ground - tall * 0.12, tall * 0.03, tall);
}

function edgeOf(x: number, width: number, base: number): number {
  const fromMiddle = Math.abs(x / width - 0.5) * 2;
  const hill = Math.sin((x / width) * 7 + base * 30) * 0.02;
  return base + hill - fromMiddle ** 2 * 0.07;
}

function drawFireflies(
  ctx: Ctx,
  { width, height }: Size,
  color: string,
  seconds: number,
) {
  for (const index of range(16)) {
    const x = random(index + 4) * width + Math.sin(seconds * 0.6 + index) * 9;
    const y =
      height * (0.66 + random(index + 14) * 0.3) +
      Math.cos(seconds * 0.8 + index) * 5;
    const pulse = 0.5 + Math.sin(seconds * 2 + index * 1.7) * 0.5;
    drawGlow(ctx, { x, y, radius: 6 }, color, pulse * 0.7);
    ctx.fillStyle = color;
    if (pulse > 0.35) ctx.fillRect(Math.floor(x), Math.floor(y), 2, 2);
  }
}

export const pines: Paint = (ctx, size, shades, seconds) => {
  const { width, height } = size;
  fillSky(ctx, size, [
    [0, shades.dark],
    [0.32, shades.deep],
    [0.62, shades.mid],
    [0.8, shades.light],
  ]);
  drawStars(ctx, { width, height: height * 0.4 }, shades.bright, seconds, 60);

  const moon = { x: width * 0.16, y: height * 0.26, radius: height * 0.1 };
  drawGlow(ctx, { ...moon, radius: height * 0.42 }, shades.light, 0.5);
  ctx.fillStyle = shades.bright;
  fillCircle(ctx, moon.x, moon.y, moon.radius);

  for (const [row, { base, tall, gap, shade, alpha }] of RIDGES.entries()) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = shades[shade];
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 3) {
      ctx.lineTo(x, height * edgeOf(x, width, base));
    }
    ctx.lineTo(width, height);
    ctx.fill();
    for (let x = -gap; x < width + gap; x += gap) {
      const seed = row * 300 + x;
      const nudge = (random(seed) - 0.5) * gap * 0.9;
      const treeTall = height * tall * (0.55 + random(seed + 1) * 0.6);
      const ground = height * (edgeOf(x, width, base) + 0.03);
      drawPine(ctx, x + nudge, ground, treeTall);
    }
    ctx.restore();

    if (shade === "dark") continue;
    const mist = {
      x: width * (0.5 + Math.sin(seconds * 0.12 + row * 2) * 0.3),
      y: height * (base + 0.1),
      radius: width * 0.34,
    };
    ctx.save();
    ctx.scale(1, 0.32);
    drawGlow(ctx, { ...mist, y: mist.y / 0.32 }, shades.light, 0.4);
    ctx.restore();
  }
  drawFireflies(ctx, size, shades.bright, seconds);
};
