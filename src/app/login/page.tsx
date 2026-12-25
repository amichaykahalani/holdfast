"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth-shell";
import { inputClass, labelClass, primaryButton, textLink } from "@/lib/ui";

const CONFIRM_FAILED_MESSAGE =
  "הקישור לאימות לא הצליח לחבר אותך אוטומטית — ייתכן שהוא נפתח באפליקציה אחרת (כמו אפליקציית המייל) ולא בדפדפן. החשבון שלך כנראה נוצר בהצלחה — פשוט התחבר/י כאן עם האימייל והסיסמה שהזנת בהרשמה.";
const RESET_SUCCESS_MESSAGE = "הסיסמה עודכנה בהצלחה — אפשר להתחבר עכשיו.";

function LoginNotice() {
  const searchParams = useSearchParams();
  const message =
    searchParams.get("error") === "confirm_failed"
      ? CONFIRM_FAILED_MESSAGE
      : searchParams.get("reset") === "success"
        ? RESET_SUCCESS_MESSAGE
        : null;

  if (!message) return null;

  return (
    <p className="mt-4 rounded-2xl bg-lime-tint px-4 py-3 text-sm text-night">
      {message}
    </p>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (signInError) {
      setError(translateAuthError(signInError.message));
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">התחברות</h1>

      <Suspense fallback={null}>
        <LoginNotice />
      </Suspense>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <label className={labelClass}>
          אימייל
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          סיסמה
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        <Link
          href="/reset-password"
          className="-mt-1 self-end text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          שכחתי סיסמה
        </Link>

        {error && (
          <p role="alert" className="text-sm text-clay">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`${primaryButton} mt-2 w-full`}
        >
          {loading ? "מתחבר…" : "התחברות"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        עדיין אין לכם חשבון?{" "}
        <Link href="/signup" className={textLink}>
          הרשמה
        </Link>
      </p>
    </AuthShell>
  );
}
