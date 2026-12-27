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

const BRANCHES = [
  { from: [1.02, 0.42], to: [0.76, 0.06], thick: 0.02 },
  { from: [0.92, 0.25], to: [0.7, 0.22], thick: 0.011 },
  { from: [0.96, 0.33], to: [0.84, 0.52], thick: 0.01 },
  { from: [0.84, 0.13], to: [0.74, -0.04], thick: 0.009 },
] as const;

function drawMountain(ctx: Ctx, { width, height }: Size, shades: Shades) {
  ctx.fillStyle = shades.mid;
  fillShape(ctx, [
    [width * 0.3, height * 0.88],
    [width * 0.55, height * 0.5],
    [width * 0.6, height * 0.5],
    [width * 0.88, height * 0.88],
  ]);
  ctx.fillStyle = shades.bright;
  fillShape(ctx, [
    [width * 0.55, height * 0.5],
    [width * 0.6, height * 0.5],
    [width * 0.655, height * 0.575],
    [width * 0.62, height * 0.56],
    [width * 0.59, height * 0.6],
    [width * 0.56, height * 0.565],
    [width * 0.505, height * 0.57],
  ]);
}

function drawGate(ctx: Ctx, { width, height }: Size, color: string) {
  const x = width * 0.17;
  const top = height * 0.52;
  const half = height * 0.13;
  ctx.fillStyle = color;
  for (const side of [-1, 1]) {
    const post = x + side * half * 0.72;
    fillShape(ctx, [
      [post - height * 0.013, top],
      [post + height * 0.013, top],
      [post + height * 0.013 + side * 3, height * 0.93],
      [post - height * 0.013 + side * 3, height * 0.93],
    ]);
  }
  fillShape(ctx, [
    [x - half * 1.3, top - height * 0.05],
    [x, top - height * 0.03],
    [x + half * 1.3, top - height * 0.05],
    [x + half * 1.18, top],
    [x - half * 1.18, top],
  ]);
  ctx.fillRect(x - half * 0.95, top + height * 0.05, half * 1.9, height * 0.02);
  ctx.fillRect(x - height * 0.012, top, height * 0.024, height * 0.05);
}

function drawTree(ctx: Ctx, { width, height }: Size, shades: Shades) {
  ctx.strokeStyle = shades.dark;
  ctx.lineCap = "round";
  for (const { from, to, thick } of BRANCHES) {
    ctx.lineWidth = height * thick;
    ctx.beginPath();
    ctx.moveTo(width * from[0], height * from[1]);
    ctx.quadraticCurveTo(
      width * (from[0] + to[0]) * 0.5,
      height * (from[1] + to[1]) * 0.42,
      width * to[0],
      height * to[1],
    );
    ctx.stroke();
  }

  const petals = [shades.mid, shades.light, shades.deep];
  for (const [branch, { from, to }] of BRANCHES.entries()) {
    for (const index of range(54)) {
      const seed = branch * 100 + index;
      const along = random(seed);
      const bend = Math.sin(along * Math.PI) * 0.05;
      const x = from[0] + (to[0] - from[0]) * along;
      const y = from[1] + (to[1] - from[1]) * along - bend;
      ctx.fillStyle = petals[index % petals.length] ?? shades.mid;
      fillCircle(
        ctx,
        width * (x + (random(seed + 1) - 0.5) * 0.07),
        height * (y + (random(seed + 2) - 0.5) * 0.13),
        height * (0.009 + random(seed + 4) * 0.017),
      );
    }
  }
}

function drawPetals(
  ctx: Ctx,
  { width, height }: Size,
  color: string,
  seconds: number,
) {
  ctx.fillStyle = color;
  for (const index of range(46)) {
    const speed = 0.03 + random(index + 3) * 0.03;
    const fall = (random(index) + seconds * speed) % 1;
    const sway = Math.sin(seconds + index) * 0.015;
    const x = random(index + 50) * 1.2 - fall * 0.25 + sway;
    ctx.save();
    ctx.translate(x * width, fall * height);
    ctx.rotate(seconds * 0.8 + index);
    fillOval(ctx, 0, 0, height * 0.009, height * 0.0045);
    ctx.restore();
  }
}

export const blossom: Paint = (ctx, size, shades, seconds) => {
  const { width, height } = size;
  fillSky(ctx, size, [
    [0, shades.light],
    [0.45, shades.bright],
    [0.9, shades.light],
  ]);
  const sun = { x: width * 0.33, y: height * 0.8, radius: height * 0.5 };
  drawGlow(ctx, sun, shades.mid, 0.35);
  drawMountain(ctx, size, shades);

  ctx.fillStyle = shades.light;
  ctx.fillRect(0, height * 0.86, width, height);
  ctx.fillStyle = shades.mid;
  for (const index of range(60)) {
    const wave = Math.sin(seconds * 1.3 + index * 2);
    const wide = 5 + random(index) * 16 + wave * 3;
    const y = height * (0.87 + random(index + 30) * 0.13);
    ctx.fillRect(random(index + 9) * width, y, wide, 1);
  }

  drawGate(ctx, size, shades.dark);
  drawTree(ctx, size, shades);
  drawPetals(ctx, size, shades.deep, seconds);
};
