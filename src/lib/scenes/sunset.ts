import {
  type Ctx,
  drawGlow,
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

const HORIZON = 0.68;

function drawClouds(
  ctx: Ctx,
  { width, height }: Size,
  shades: Shades,
  seconds: number,
) {
  ctx.save();
  for (const index of range(9)) {
    const wide = width * (0.06 + random(index + 3) * 0.1);
    const drift = random(index + 20) * width * 1.4 + seconds * 0.9;
    const x = (drift % (width * 1.4)) - width * 0.2;
    const y = height * (0.12 + random(index + 60) * 0.44);
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = y > height * 0.38 ? shades.mid : shades.deep;
    for (const puff of range(4)) {
      const lift = Math.sin((puff / 3) * Math.PI) * height * 0.022;
      const puffX = x + (puff - 1.5) * wide * 0.42;
      fillOval(ctx, puffX, y - lift, wide * 0.4, height * 0.022);
    }
  }
  ctx.restore();
}

function drawBoat(
  ctx: Ctx,
  { width, height }: Size,
  color: string,
  seconds: number,
) {
  const size = height * 0.13;
  ctx.save();
  ctx.translate(width * 0.17, height * 0.77 + Math.sin(seconds) * 1.2);
  ctx.rotate(Math.sin(seconds * 0.8) * 0.04);
  ctx.fillStyle = color;
  fillShape(ctx, [
    [-size * 0.62, 0],
    [size * 0.66, 0],
    [size * 0.42, size * 0.22],
    [-size * 0.42, size * 0.22],
  ]);
  fillShape(ctx, [
    [0, -size * 1.3],
    [0, -size * 0.08],
    [size * 0.62, -size * 0.08],
  ]);
  fillShape(ctx, [
    [-size * 0.07, -size * 1.05],
    [-size * 0.07, -size * 0.08],
    [-size * 0.46, -size * 0.08],
  ]);
  ctx.restore();
}

function drawBirds(
  ctx: Ctx,
  { width, height }: Size,
  color: string,
  seconds: number,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  for (const index of range(5)) {
    const x = width * (0.63 + random(index) * 0.16) + Math.sin(seconds / 3) * 6;
    const y = height * (0.14 + random(index + 8) * 0.14);
    const flap = 2 + Math.sin(seconds * 5 + index) * 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - flap);
    ctx.lineTo(x, y);
    ctx.lineTo(x + 5, y - flap);
    ctx.stroke();
  }
}

export const sunset: Paint = (ctx, size, shades, seconds) => {
  const { width, height } = size;
  const horizon = height * HORIZON;
  const sun = { x: width * 0.8, y: horizon, radius: height * 0.27 };
  fillSky(ctx, size, [
    [0, shades.dark],
    [0.26, shades.deep],
    [0.5, shades.mid],
    [HORIZON, shades.light],
  ]);
  drawGlow(ctx, { ...sun, radius: height * 0.62 }, shades.bright, 0.5);
  ctx.fillStyle = shades.bright;
  fillCircle(ctx, sun.x, sun.y, sun.radius);
  drawClouds(ctx, size, shades, seconds);

  const sea = ctx.createLinearGradient(0, horizon, 0, height);
  sea.addColorStop(0, shades.mid);
  sea.addColorStop(0.35, shades.deep);
  sea.addColorStop(1, shades.dark);
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, width, height);

  ctx.fillStyle = shades.dark;
  fillShape(ctx, [
    [0, horizon],
    [0, height * 0.56],
    [width * 0.05, height * 0.53],
    [width * 0.12, height * 0.61],
    [width * 0.19, height * 0.63],
    [width * 0.27, horizon],
  ]);

  for (const index of range(150)) {
    const depth = random(index);
    const isUnderSun = index % 3 !== 0;
    const spread = (random(index + 40) - 0.5) * (0.24 + depth * 0.26);
    const x = isUnderSun ? 0.8 + spread : random(index + 90);
    const wave = Math.sin(seconds * 1.7 + index * 1.9);
    const wide = (3 + depth * 13) * (0.75 + wave * 0.35);
    ctx.fillStyle = isUnderSun ? shades.bright : shades.mid;
    if (isUnderSun && index % 2 === 0) ctx.fillStyle = shades.light;
    const y = horizon + 2 + depth * (height - horizon);
    ctx.fillRect(width * x - wide / 2, y, wide, 1 + depth);
  }

  drawBoat(ctx, size, shades.dark, seconds);
  drawBirds(ctx, size, shades.dark, seconds);
};
