"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/auth-errors";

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
      <main className="mx-auto flex max-w-sm flex-1 flex-col justify-center px-6 py-20 text-center">
        <p className="text-sm text-ink-muted">בודקים את הקישור…</p>
      </main>
    );
  }

  if (status === "invalid") {
    return (
      <main className="mx-auto flex max-w-sm flex-1 flex-col justify-center px-6 py-20 text-center">
        <h1 className="text-2xl font-semibold text-ink">
          הקישור אינו תקין
        </h1>
        <p className="mt-3 text-sm text-ink-muted">
          הקישור לאיפוס הסיסמה אינו תקין או שפג תוקפו.
        </p>
        <Link
          href="/reset-password"
          className="mt-6 text-sm text-accent hover:text-accent-hover"
        >
          בקשת קישור חדש
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-sm flex-1 flex-col justify-center px-6 py-20">
      <h1 className="text-2xl font-semibold text-ink">בחירת סיסמה חדשה</h1>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-ink">
          סיסמה חדשה
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-line px-3 py-2 focus:border-accent focus:outline-none"
          />
        </label>

        {error && <p className="text-sm text-clay">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-lg bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-hover disabled:opacity-50"
        >
          {loading ? "מעדכן…" : "עדכון סיסמה"}
        </button>
      </form>
    </main>
  );
}
