"use client";

import Link from "next/link";
import { offsetButton } from "./offset-button";

export function IdeaLink() {
  function goToForm(event: React.MouseEvent) {
    const input = document.querySelector<HTMLInputElement>("#idea [name=idea]");
    if (!input) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    input.focus({ preventScroll: true });
  }

  return (
    <Link
      href="/#idea"
      onClick={goToForm}
      className={offsetButton({
        size: "small",
        className: "whitespace-nowrap shadow-[-2px_2px_0_0_var(--pencil)]",
      })}
    >
      Check an idea
    </Link>
  );
}
