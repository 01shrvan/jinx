"use client";

import { useEffect, useRef } from "react";
import { createDither } from "@/lib/dither";
import { clearMiddle, readShades, SCENES } from "@/lib/scenes";
import type { SceneName } from "@/lib/themes";
import { cn } from "@/lib/utils";

const FRAME_MS = 90;

export function Scene({
  name,
  isStill = false,
  pixel = 3,
  className,
}: {
  name: SceneName;
  isStill?: boolean;
  pixel?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;

    const shades = readShades(canvas);
    const dither = createDither(ctx, Object.values(shades));
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seconds = 2;

    function draw() {
      if (!canvas || !ctx || canvas.width < 2 || canvas.height < 2) return;
      const size = { width: canvas.width, height: canvas.height };
      SCENES[name](ctx, size, shades, seconds);
      if (size.height > size.width) {
        const calm = name === "blossom" ? shades.bright : shades.dark;
        clearMiddle(ctx, size, calm);
      }
      dither(size.width, size.height);
    }

    const resizer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      canvas.width = Math.ceil(entry.contentRect.width / pixel);
      canvas.height = Math.ceil(entry.contentRect.height / pixel);
      draw();
    });
    resizer.observe(canvas);
    if (isStill || isCalm) return () => resizer.disconnect();

    const timer = setInterval(() => {
      if (document.hidden) return;
      seconds += FRAME_MS / 1000;
      draw();
    }, FRAME_MS);
    return () => {
      clearInterval(timer);
      resizer.disconnect();
    };
  }, [name, isStill, pixel]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("size-full [image-rendering:pixelated]", className)}
    />
  );
}
