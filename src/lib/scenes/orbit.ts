import {
  type Ctx,
  drawGlow,
  drawStars,
  fillCircle,
  fillOval,
  type Paint,
  random,
  range,
  type Shades,
  type Size,
} from "./shapes";

const TILT = -0.32;

function drawRing(ctx: Ctx, radius: number, shades: Shades, isFront: boolean) {
  const [start, end] = isFront ? [0, Math.PI] : [Math.PI, Math.PI * 2];
  for (const [far, thick, color] of [
    [1.95, 0.09, shades.mid],
    [1.72, 0.16, shades.light],
    [1.5, 0.05, shades.bright],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = radius * thick;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * far, radius * far * 0.24, 0, start, end);
    ctx.stroke();
  }
}

function drawPlanet(
  ctx: Ctx,
  { width, height }: Size,
  shades: Shades,
  seconds: number,
) {
  const radius = height * 0.25;
  ctx.save();
  ctx.translate(width * 0.82, height * 0.42);
  drawGlow(ctx, { x: 0, y: 0, radius: radius * 2.3 }, shades.mid, 0.55);
  ctx.rotate(TILT);
  drawRing(ctx, radius, shades, false);

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  const body = ctx.createRadialGradient(
    -radius * 0.45,
    -radius * 0.45,
    radius * 0.1,
    0,
    0,
    radius * 1.15,
  );
  body.addColorStop(0, shades.bright);
  body.addColorStop(0.35, shades.light);
  body.addColorStop(0.75, shades.mid);
  body.addColorStop(1, shades.deep);
  ctx.fillStyle = body;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = shades.deep;
  for (const index of range(6)) {
    const y = radius * (-0.75 + index * 0.3);
    const drift = Math.sin(seconds * 0.2 + index) * radius * 0.25;
    fillOval(ctx, drift, y, radius * 1.1, radius * 0.05);
  }
  ctx.restore();

  drawRing(ctx, radius, shades, true);
  ctx.restore();
}

function drawGround(ctx: Ctx, { width, height }: Size, shades: Shades) {
  const top = height * 0.86;
  ctx.fillStyle = shades.deep;
  fillOval(ctx, width * 0.45, height * 1.32, width * 0.85, height * 0.5);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(
    width * 0.45,
    height * 1.32,
    width * 0.85,
    height * 0.5,
    0,
    0,
    Math.PI * 2,
  );
  ctx.clip();
  for (const index of range(16)) {
    const x = random(index + 5) * width;
    const y = top + random(index + 25) * height * 0.16;
    const wide = width * (0.012 + random(index + 45) * 0.035);
    ctx.fillStyle = shades.mid;
    fillOval(ctx, x, y + 1.5, wide, wide * 0.3);
    ctx.fillStyle = shades.dark;
    fillOval(ctx, x, y, wide, wide * 0.28);
  }
  ctx.restore();
}

function drawRocket(
  ctx: Ctx,
  { width, height }: Size,
  shades: Shades,
  seconds: number,
) {
  const size = height * 0.2;
  const flame = 0.2 + Math.abs(Math.sin(seconds * 11)) * 0.18;
  ctx.save();
  ctx.translate(width * 0.12, height * 0.5 + Math.sin(seconds * 0.9) * 3);
  ctx.rotate(0.42);
  ctx.fillStyle = shades.light;
  fillOval(ctx, 0, size * 0.58, size * 0.1, size * flame);
  ctx.fillStyle = shades.mid;
  ctx.fill(
    new Path2D(
      `M${-size * 0.16} ${size * 0.1}L${-size * 0.34} ${size * 0.5}L0 ${size * 0.38}L${size * 0.34} ${size * 0.5}L${size * 0.16} ${size * 0.1}Z`,
    ),
  );
  ctx.fillStyle = shades.bright;
  fillOval(ctx, 0, 0, size * 0.2, size * 0.5);
  ctx.fillStyle = shades.deep;
  fillCircle(ctx, 0, -size * 0.12, size * 0.09);
  ctx.restore();
}

function drawShootingStar(
  ctx: Ctx,
  { width, height }: Size,
  color: string,
  seconds: number,
) {
  const along = (seconds % 7) / 0.9;
  if (along > 1) return;
  const x = width * (0.15 + along * 0.4);
  const y = height * (0.05 + along * 0.16);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 26 * (1 - along * 0.5), y - 7);
  ctx.stroke();
}

export const orbit: Paint = (ctx, size, shades, seconds) => {
  const { width, height } = size;
  ctx.fillStyle = shades.dark;
  ctx.fillRect(0, 0, width, height);
  const cloud = { x: width * 0.3, y: height * 0.9, radius: height * 0.9 };
  drawGlow(ctx, cloud, shades.deep, 0.9);
  drawStars(ctx, size, shades.bright, seconds, 150);
  drawShootingStar(ctx, size, shades.bright, seconds);
  drawPlanet(ctx, size, shades, seconds);
  drawGround(ctx, size, shades);
  drawRocket(ctx, size, shades, seconds);
};
