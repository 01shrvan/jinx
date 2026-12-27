"use client";

import { useEffect, useRef } from "react";

const WIDTH = 200;
const HEIGHT = 120;
const FRAME_MS = 50;

const LEAVES = Array.from({ length: 34 }, (_, index) => ({
  x: (index * 53) % WIDTH,
  y: (index * 37) % HEIGHT,
  size: 9 + ((index * 7) % 13),
  tilt: ((index * 29) % 60) / 10,
  speed: 0.25 + ((index * 11) % 10) / 30,
}));

function drawLeaves(ctx: CanvasRenderingContext2D, seconds: number) {
  for (const leaf of LEAVES) {
    const sway = Math.sin(seconds * leaf.speed + leaf.tilt);
    ctx.save();
    ctx.translate(leaf.x + sway * 5, leaf.y + sway * 2);
    ctx.rotate(leaf.tilt + sway * 0.18);
    ctx.beginPath();
    ctx.ellipse(0, 0, leaf.size, leaf.size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCat(ctx: CanvasRenderingContext2D, seconds: number) {
  const tail = Math.sin(seconds * 0.9) * 9;
  ctx.save();
  ctx.translate(158, 18);
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.lineTo(-11, -10);
  ctx.lineTo(-3, -2);
  ctx.lineTo(4, -2);
  ctx.lineTo(12, -10);
  ctx.lineTo(15, 6);
  ctx.bezierCurveTo(17, 18, 13, 22, 12, 26);
  ctx.bezierCurveTo(24, 40, 27, 66, 24, 110);
  ctx.lineTo(-24, 110);
  ctx.bezierCurveTo(-26, 66, -22, 40, -11, 26);
  ctx.bezierCurveTo(-13, 22, -16, 18, -14, 6);
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-20, 92);
  ctx.bezierCurveTo(-46, 94, -44, 58, -52 + tail, 48);
  ctx.stroke();
  ctx.restore();
}

export function Sunlight({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const wall = styles.getPropertyValue("--moss");
    const shade = styles.getPropertyValue("--moss-deep");
    const light = styles.getPropertyValue("--eye");

    function draw(seconds: number) {
      if (!ctx) return;
      ctx.globalAlpha = 1;
      ctx.filter = "none";
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      const sun = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
      sun.addColorStop(0, light);
      sun.addColorStop(0.75, wall);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.filter = "blur(3px)";
      ctx.fillStyle = shade;
      ctx.strokeStyle = shade;
      ctx.globalAlpha = 0.42;
      drawLeaves(ctx, seconds);
      ctx.filter = "blur(1.5px)";
      ctx.globalAlpha = 0.72;
      drawCat(ctx, seconds);
    }

    draw(0);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let last = 0;
    let isVisible = true;
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting ?? false;
    });
    observer.observe(canvas);

    function tick(time: number) {
      frame = requestAnimationFrame(tick);
      if (!isVisible || time - last < FRAME_MS) return;
      last = time;
      draw(time / 1000);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      className={className}
      aria-hidden="true"
    />
  );
}
