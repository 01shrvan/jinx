"use client";

import { useActionState } from "react";
import { useVisit } from "@/components/common/page-cat";
import { type FormResult, startCheck } from "@/server/actions";

export function useStartCheck() {
  const visit = useVisit();
  const [result, submit, isPending] = useActionState(
    async (previous: FormResult, form: FormData) => {
      const next = await startCheck(previous, form);
      if (next.path) visit(next.path);
      return next;
    },
    {},
  );
  return { result, submit, isPending };
}
