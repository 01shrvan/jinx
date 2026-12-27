import { drawSittingCat } from "./cat";
import {
  type Ctx,
  drawGlow,
  drawStars,
  fillCircle,
  fillOval,
  fillShape,
  fillSky,
  type Paint,
  random,
  range,
  type Shades,
  type Size,
} from "./shapes";

function drawTowers(ctx: Ctx, { width, height }: Size, shades: Shades) {
  let left = 0;
  for (const index of range(40)) {
    if (left > width) return;
    const wide = Math.round(height * (0.06 + random(index + 9) * 0.09));
    const top = height * (0.86 - random(index + 90) * 0.24);
    ctx.fillStyle = shades.deep;
    ctx.fillRect(left, top, wide, height);
    ctx.fillStyle = shades.bright;
    for (let y = top + 4; y < height; y += 6) {
      for (let x = left + 3; x < left + wide - 3; x += 5) {
        if (random(x * 3.7 + y * 1.3) > 0.72) ctx.fillRect(x, y, 2, 2);
      }
    }
    left += wide + 1;
  }
}

export const rooftop: Paint = (ctx, size, shades, seconds) => {
  const { width, height } = size;
  fillSky(ctx, size, [
    [0, shades.dark],
    [0.4, shades.deep],
    [0.72, shades.mid],
    [0.95, shades.light],
  ]);
  drawStars(ctx, { width, height: height * 0.5 }, shades.bright, seconds, 90);

  const moon = { x: width * 0.86, y: height * 0.36, radius: height * 0.19 };
  drawGlow(ctx, { ...moon, radius: moon.radius * 2.4 }, shades.light, 0.4);
  ctx.fillStyle = shades.bright;
  fillCircle(ctx, moon.x, moon.y, moon.radius);

  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = shades.light;
  for (const index of range(7)) {
    const drift = (random(index + 40) * width + seconds * 1.2) % (width * 1.3);
    const y = height * (0.34 + random(index + 70) * 0.3);
    const wide = width * (0.07 + random(index) * 0.09);
    fillOval(ctx, drift - width * 0.15, y, wide, height * 0.012);
  }
  ctx.restore();

  drawTowers(ctx, size, shades);

  const ridge = height * 0.84;
  ctx.fillStyle = shades.dark;
  fillShape(ctx, [
    [width * 0.56, height],
    [width * 0.72, ridge],
    [width, ridge],
    [width, height],
  ]);
  ctx.fillRect(width * 0.95, ridge - height * 0.11, height * 0.06, height);
  ctx.fillRect(width * 0.745, ridge - height * 0.17, 1.5, height * 0.17);
  ctx.fillRect(width * 0.73, ridge - height * 0.16, height * 0.06, 1.5);
  ctx.fillRect(width * 0.735, ridge - height * 0.13, height * 0.04, 1.5);

  const cat = { x: moon.x, ground: ridge + 2, height: height * 0.32 };
  drawSittingCat(ctx, cat, shades.dark, shades.bright, seconds);
};
