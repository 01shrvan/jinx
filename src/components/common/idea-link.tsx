"use client";

import { Link } from "@/components/common/link";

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
      href="/new"
      onClick={goToForm}
      className="ml-1 rounded-full bg-eye px-4.5 py-2.5 leading-none font-medium text-ink transition-colors hover:bg-sheet"
    >
      Check<span className="max-sm:sr-only"> an idea</span>
    </Link>
  );
}
