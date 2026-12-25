"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth-shell";
import { inputClass, labelClass, primaryButton, textLink } from "@/lib/ui";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);

    if (signUpError) {
      setError(translateAuthError(signUpError.message));
      return;
    }

    if (!data.session) {
      // Email confirmation is required before a session exists.
      setConfirmSent(true);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  if (confirmSent) {
    return (
      <AuthShell center>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">בדקו את האימייל</h1>
        <p className="mt-3 text-sm text-ink-muted">
          שלחנו קישור אישור לכתובת {email}. יש ללחוץ עליו כדי להפעיל את
          החשבון, ואז להתחבר.
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">יצירת חשבון</h1>
      <p className="mt-1 text-sm text-ink-muted">
        לפרילנסרים בלבד — לקוחות לא צריכים חשבון.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <label className={labelClass}>
          שם
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </label>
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
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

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
          {loading ? "יוצר חשבון…" : "הרשמה"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        כבר יש לכם חשבון?{" "}
        <Link href="/login" className={textLink}>
          התחברות
        </Link>
      </p>
    </AuthShell>
  );
}
