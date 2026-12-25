"use client";

import { useRouter } from "next/navigation";

// Real browser-history back — returns wherever the user actually came
// from (dashboard, /r/[id], search, etc.), not a fixed destination.
// Falls back to the landing page if this tab has no prior history (e.g.
// the page was opened directly, not navigated to).
export function BackLink() {
  const router = useRouter();

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="flex min-h-11 items-center gap-1 rounded-full bg-white px-4 text-sm font-medium text-ink-muted ring-1 ring-inset ring-line hover:text-ink"
    >
      <span aria-hidden="true">→</span>
      חזרה
    </button>
  );
}
