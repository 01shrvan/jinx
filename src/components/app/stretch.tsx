"use client";

import { useEffect, useRef, useState } from "react";

export function Stretch({
  isOpen,
  children,
}: {
  isOpen: boolean;
  children: React.ReactNode;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const observer = new ResizeObserver(() => setHeight(content.offsetHeight));
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={!isOpen}
      style={{ height: isOpen ? height : 0 }}
      className="w-0 min-w-full overflow-hidden transition-[height] duration-500 ease-settle"
    >
      <div ref={contentRef}>{children}</div>
    </div>
  );
}
