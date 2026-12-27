"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { applyEvent, emptyCheck, type StoredEvent } from "@/lib/check-state";

const FIRST_FRAME = 66;
const REST_MS = 7000;

function pauseAfter(event: StoredEvent): number {
  if (event.type === "site") return event.site.match ? 420 : 130;
  if (event.type === "step") return 200;
  return 700;
}

export function useReplay(events: StoredEvent[]) {
  const reducedMotion = useReducedMotion();
  const [position, setPosition] = useState(FIRST_FRAME);
  const end = events.length;

  useEffect(() => {
    if (reducedMotion) {
      setPosition(end);
      return;
    }
    const current = events[position - 1];
    const isOver = position >= end;
    const delay = isOver || !current ? REST_MS : pauseAfter(current);
    const timer = setTimeout(
      () => setPosition(isOver ? FIRST_FRAME : position + 1),
      delay,
    );
    return () => clearTimeout(timer);
  }, [position, end, events, reducedMotion]);

  return useMemo(
    () => events.slice(0, position).reduce(applyEvent, emptyCheck),
    [events, position],
  );
}
