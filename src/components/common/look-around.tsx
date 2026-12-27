"use client";

import { useEffect, useRef } from "react";

export function LookAround({ children, ...rest }: React.ComponentProps<"div">) {
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;

    function look(event: PointerEvent) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (event.clientX / innerWidth) * 2 - 1;
        const y = (event.clientY / innerHeight) * 2 - 1;
        areaRef.current?.style.setProperty("--look-x", x.toFixed(3));
        areaRef.current?.style.setProperty("--look-y", y.toFixed(3));
      });
    }

    addEventListener("pointermove", look, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", look);
    };
  }, []);

  return (
    <div ref={areaRef} {...rest}>
      {children}
    </div>
  );
}
