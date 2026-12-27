"use client";

import { useEffect, useReducer } from "react";
import { applyEvent, type CheckState } from "@/lib/check-state";

export function useCheck(
  checkId: string,
  initial: CheckState,
  lastSeq: number,
): CheckState {
  const [state, dispatch] = useReducer(applyEvent, initial);
  const isOver = state.verdict !== null || state.failed;

  useEffect(() => {
    if (isOver) return;
    const source = new EventSource(
      `/api/checks/${checkId}/events?after=${lastSeq}`,
    );
    source.onmessage = (message) => dispatch(JSON.parse(message.data));
    return () => source.close();
  }, [checkId, lastSeq, isOver]);

  return state;
}
