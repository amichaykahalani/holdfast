"use client";

import { useState } from "react";
import { primaryButton } from "@/lib/ui";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      {/* dir="ltr": a URL is inherently left-to-right content — without
          this it sits oddly inside the page's RTL context. */}
      <input
        readOnly
        dir="ltr"
        value={url}
        className="min-w-0 flex-1 rounded-2xl border border-line bg-paper px-4 py-3 text-start text-base text-ink sm:text-sm"
        onFocus={(e) => e.target.select()}
      />
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className={primaryButton}
      >
        {copied ? "הועתק ✓" : "העתקת הקישור"}
      </button>
    </div>
  );
}
