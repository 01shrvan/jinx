"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useVisit } from "@/components/common/page-cat";
import { authClient } from "./auth-client";

export function useSignOut(goTo = "/") {
  const visit = useVisit();
  const [isLeaving, setIsLeaving] = useState(false);

  async function signOut() {
    setIsLeaving(true);
    const { error } = await authClient.signOut();
    if (error) {
      setIsLeaving(false);
      toast.error("That didn't work. Please try again.");
      return;
    }
    visit(goTo, true);
  }

  return { signOut, isLeaving };
}
