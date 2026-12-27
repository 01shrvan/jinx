"use client";

import { useRouter } from "next/navigation";
import { useEffect, useReducer } from "react";
import { applyEvent, type CheckState } from "@/lib/check-state";

export function useCheck(
  checkId: string,
  initial: CheckState,
  lastSeq: number,
): CheckState {
  const [state, dispatch] = useReducer(applyEvent, initial);
  const router = useRouter();
  const isOver = state.verdict !== null || state.failed;
  const wasOver = initial.verdict !== null || initial.failed;

  useEffect(() => {
    if (isOver) return;
    const source = new EventSource(
      `/api/checks/${checkId}/events?after=${lastSeq}`,
    );
    source.onmessage = (message) => dispatch(JSON.parse(message.data));
    return () => source.close();
  }, [checkId, lastSeq, isOver]);

  useEffect(() => {
    if (isOver && !wasOver) router.refresh();
  }, [isOver, wasOver, router]);

  return state;
}
