const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
];

type Shade = { color: [number, number, number]; light: number };

function lightness(red: number, green: number, blue: number): number {
  return red * 0.299 + green * 0.587 + blue * 0.114;
}

function toShade(ctx: CanvasRenderingContext2D, css: string): Shade {
  ctx.fillStyle = css;
  const hex = Number.parseInt(String(ctx.fillStyle).slice(1), 16);
  const color: Shade["color"] = [
    (hex >> 16) & 255,
    (hex >> 8) & 255,
    hex & 255,
  ];
  return { color, light: lightness(...color) };
}

function pickShade(shades: Shade[], light: number, threshold: number) {
  let darker = shades[0];
  for (const shade of shades) {
    if (!darker || light <= shade.light) {
      if (!darker || shade === darker) return shade;
      const share = (light - darker.light) / (shade.light - darker.light);
      return share > threshold ? shade : darker;
    }
    darker = shade;
  }
  return darker;
}

export function createDither(ctx: CanvasRenderingContext2D, colors: string[]) {
  const shades = colors
    .map((css) => toShade(ctx, css))
    .sort((a, b) => a.light - b.light);

  return (width: number, height: number) => {
    const image = ctx.getImageData(0, 0, width, height);
    const { data } = image;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const at = (y * width + x) * 4;
        const light = lightness(
          data[at] ?? 0,
          data[at + 1] ?? 0,
          data[at + 2] ?? 0,
        );
        const threshold = ((BAYER[(y & 7) * 8 + (x & 7)] ?? 0) + 0.5) / 64;
        const shade = pickShade(shades, light, threshold);
        if (!shade) continue;
        data.set(shade.color, at);
        data[at + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  };
}
