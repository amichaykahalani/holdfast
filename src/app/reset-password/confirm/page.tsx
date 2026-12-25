"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/auth-errors";
import { AuthShell } from "@/components/auth-shell";
import { inputClass, labelClass, primaryButton, textLink } from "@/lib/ui";

type SessionStatus = "checking" | "ready" | "invalid";

export default function ResetPasswordConfirmPage() {
  const router = useRouter();
  const [status, setStatus] = useState<SessionStatus>("checking");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // /auth/callback already exchanged the recovery code for a session
    // before redirecting here — this just confirms it actually landed.
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setStatus(user ? "ready" : "invalid");
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (updateError) {
      setError(translateAuthError(updateError.message));
      return;
    }

    router.push("/login?reset=success");
  }

  if (status === "checking") {
    return (
      <AuthShell center>
        <p className="text-sm text-ink-muted">בודקים את הקישור…</p>
      </AuthShell>
    );
  }

  if (status === "invalid") {
    return (
      <AuthShell center>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          הקישור אינו תקין
        </h1>
        <p className="mt-3 text-sm text-ink-muted">
          הקישור לאיפוס הסיסמה אינו תקין או שפג תוקפו.
        </p>
        <Link
          href="/reset-password"
          className={`${textLink} mt-6 inline-block text-sm`}
        >
          בקשת קישור חדש
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">בחירת סיסמה חדשה</h1>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <label className={labelClass}>
          סיסמה חדשה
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
          {loading ? "מעדכן…" : "עדכון סיסמה"}
        </button>
      </form>
    </AuthShell>
  );
}
