import Link from "next/link";

// The "Kept" wordmark. Latin text inside an RTL page, so it gets its own
// dir="ltr" to keep the letters in order.
export function Logo({
  href = "/",
  tone = "ink",
  className = "",
  prefetch,
}: {
  href?: string | null;
  tone?: "ink" | "lime";
  className?: string;
  // Full prefetch for in-app links (see AppShell); default elsewhere.
  prefetch?: boolean;
}) {
  const word = (
    <span
      dir="ltr"
      className={`text-2xl font-black tracking-tight ${tone === "lime" ? "text-lime" : "text-ink"} ${className}`}
    >
      Kept
    </span>
  );
  return href ? (
    <Link href={href} prefetch={prefetch} aria-label="Kept — דף הבית">
      {word}
    </Link>
  ) : (
    word
  );
}
