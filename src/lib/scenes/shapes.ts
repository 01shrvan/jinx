export type Ctx = CanvasRenderingContext2D;
export type Size = { width: number; height: number };
export type Point = [number, number];

const SHADES = ["dark", "deep", "mid", "light", "bright"] as const;
export type Shades = Record<(typeof SHADES)[number], string>;

export type Paint = (
  ctx: Ctx,
  size: Size,
  shades: Shades,
  seconds: number,
) => void;

export function readShades(element: Element): Shades {
  const styles = getComputedStyle(element);
  return Object.fromEntries(
    SHADES.map((name) => [
      name,
      styles.getPropertyValue(`--scene-${name}`).trim(),
    ]),
  ) as Shades;
}

export function random(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export function range(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index);
}

export function fillSky(
  ctx: Ctx,
  { width, height }: Size,
  stops: [number, string][],
) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of stops) sky.addColorStop(at, color);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
}

export function fillCircle(ctx: Ctx, x: number, y: number, radius: number) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function fillOval(
  ctx: Ctx,
  x: number,
  y: number,
  wide: number,
  tall: number,
) {
  ctx.beginPath();
  ctx.ellipse(x, y, wide, tall, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function fillShape(ctx: Ctx, points: Point[]) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

export function fade(ctx: Ctx, color: string): string {
  ctx.fillStyle = color;
  return `${ctx.fillStyle}00`;
}

export function drawGlow(
  ctx: Ctx,
  at: { x: number; y: number; radius: number },
  color: string,
  strength: number,
) {
  const { x, y, radius } = at;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, fade(ctx, color));
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function drawStars(
  ctx: Ctx,
  { width, height }: Size,
  color: string,
  seconds: number,
  count: number,
) {
  ctx.save();
  ctx.fillStyle = color;
  for (const index of range(count)) {
    ctx.globalAlpha =
      0.4 + Math.sin(seconds * 1.6 + index * 2.3) * 0.35 + random(index) * 0.2;
    ctx.fillRect(
      Math.floor(random(index + 200) * width),
      Math.floor(random(index + 500) * height),
      1,
      1,
    );
  }
  ctx.restore();
}
