"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/auth-errors";

const LINK_FAILED_MESSAGE =
  "הקישור לאיפוס פג תוקף או כבר נוצל. אפשר לבקש קישור חדש למטה.";

function LinkFailedNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("error") !== "link_failed") return null;

  return (
    <p className="mt-4 rounded-lg bg-amber-tint px-4 py-3 text-sm text-amber">
      {LINK_FAILED_MESSAGE}
    </p>
  );
}

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password/confirm`,
      },
    );

    setLoading(false);

    if (resetError) {
      setError(translateAuthError(resetError.message));
      return;
    }

    setSent(true);
  }

  if (sent) {
    return (
      <main className="mx-auto flex max-w-sm flex-1 flex-col justify-center px-6 py-20 text-center">
        <h1 className="text-2xl font-semibold text-ink">בדקו את האימייל</h1>
        <p className="mt-3 text-sm text-ink-muted">
          אם קיים חשבון בכתובת {email}, נשלח אליו קישור לאיפוס הסיסמה. יש
          ללחוץ עליו כדי לבחור סיסמה חדשה.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-sm flex-1 flex-col justify-center px-6 py-20">
      <h1 className="text-2xl font-semibold text-ink">איפוס סיסמה</h1>
      <p className="mt-1 text-sm text-ink-muted">
        נשלח לכם קישור לאיפוס הסיסמה לכתובת האימייל שלכם.
      </p>

      <Suspense fallback={null}>
        <LinkFailedNotice />
      </Suspense>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-ink">
          אימייל
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-line px-3 py-2 focus:border-accent focus:outline-none"
          />
        </label>

        {error && <p className="text-sm text-clay">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-lg bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
        >
          {loading ? "שולח…" : "שליחת קישור לאיפוס"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        נזכרתם בסיסמה?{" "}
        <Link href="/login" className="text-accent hover:text-accent-hover">
          התחברות
        </Link>
      </p>
    </main>
  );
}
