"use client";

import { useEffect, useRef } from "react";
import { HEAD, LEFT_EYE, RIGHT_EYE } from "@/components/common/cat";

const STEP = 9;
const FRAME_MS = 50;
const BLINK_EVERY = 5;

type Layer = "body" | "glow" | "eyes";
type Point = { x: number; y: number };

function paintLayer(
  layer: Layer,
  columns: number,
  rows: number,
  look: Point,
  openness: number,
): Uint8ClampedArray {
  const canvas = new OffscreenCanvas(columns, rows);
  const ctx = canvas.getContext("2d");
  if (!ctx) return new Uint8ClampedArray(columns * rows * 4);

  const scale = Math.min(columns, rows) / 84;
  if (layer === "glow") ctx.filter = `blur(${Math.round(7 * scale)}px)`;
  ctx.translate(columns / 2 - 32 * scale, rows * 0.5 - 32 * scale);
  ctx.scale(scale, scale);

  if (layer !== "eyes") {
    ctx.fill(new Path2D(HEAD));
    return ctx.getImageData(0, 0, columns, rows).data;
  }

  ctx.translate(0, 34 * (1 - openness));
  ctx.scale(1, openness);
  ctx.fill(new Path2D(LEFT_EYE + RIGHT_EYE));
  ctx.globalCompositeOperation = "destination-out";
  for (const x of [22.5, 42]) {
    ctx.beginPath();
    ctx.ellipse(x + look.x * 3, 33.5 + look.y * 1.5, 1.7, 5, 0, 0, 7);
    ctx.fill();
  }
  return ctx.getImageData(0, 0, columns, rows).data;
}

export function DotCat({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const dotColor = styles.getPropertyValue("--sheet");
    const eyeColor = styles.getPropertyValue("--eye");
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const look: Point = { x: 0, y: 0 };
    const pointer: Point = { x: 0, y: 0 };
    let columns = 0;
    let rows = 0;
    let body: Uint8ClampedArray = new Uint8ClampedArray();
    let glow: Uint8ClampedArray = new Uint8ClampedArray();
    let seconds = 1;

    function draw() {
      if (!canvas || !ctx || columns === 0) return;
      const openness = seconds % BLINK_EVERY < 0.2 ? 0.12 : 1;
      const eyes = paintLayer("eyes", columns, rows, look, openness);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const alpha = (row * columns + column) * 4 + 3;
          if ((eyes[alpha] ?? 0) > 110) {
            ctx.globalAlpha = 1;
            ctx.fillStyle = eyeColor;
            ctx.fillRect(column * STEP, row * STEP, 6, 6);
            continue;
          }
          if ((body[alpha] ?? 0) > 110) continue;

          const distance = Math.hypot(column - columns / 2, row - rows / 2);
          const ring = Math.sin(distance * 0.32 - seconds * 1.6);
          const near = (glow[alpha] ?? 0) / 255;
          const strength = near * 1.1 + ring * 0.12 + 0.1;
          if (strength < 0.06) continue;
          ctx.globalAlpha = Math.min(0.75, strength);
          ctx.fillStyle = dotColor;
          const size = strength > 0.4 ? 4 : 3;
          ctx.fillRect(column * STEP, row * STEP, size, size);
        }
      }
    }

    const resizer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      canvas.width = entry.contentRect.width;
      canvas.height = entry.contentRect.height;
      columns = Math.floor(canvas.width / STEP);
      rows = Math.floor(canvas.height / STEP);
      if (columns < 1 || rows < 1) return;
      body = paintLayer("body", columns, rows, look, 1);
      glow = paintLayer("glow", columns, rows, look, 1);
      draw();
    });
    resizer.observe(canvas);

    function follow(event: PointerEvent) {
      pointer.x = (event.clientX / innerWidth) * 2 - 1;
      pointer.y = (event.clientY / innerHeight) * 2 - 1;
    }
    addEventListener("pointermove", follow, { passive: true });

    const timer = setInterval(() => {
      if (isStill || document.hidden) return;
      seconds += FRAME_MS / 1000;
      look.x += (pointer.x - look.x) * 0.2;
      look.y += (pointer.y - look.y) * 0.2;
      draw();
    }, FRAME_MS);

    return () => {
      clearInterval(timer);
      resizer.disconnect();
      removeEventListener("pointermove", follow);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
