import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/logo";
import { AppNav } from "@/components/app-nav";
import { SiteFooter } from "@/components/site-footer";

// Frame for every signed-in freelancer page (dashboard + settings): a dark
// sidebar on desktop, a compact top bar on phones.
export async function AppShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: freelancer } = user
    ? await supabase
        .from("freelancers")
        .select("paypal_email")
        .eq("id", user.id)
        .single()
    : { data: null };

  const newRequestHref = freelancer?.paypal_email
    ? "/dashboard/new"
    : "/settings/payout";

  const signOut = (
    <form action="/api/auth/sign-out" method="POST">
      <button
        type="submit"
        className="min-h-11 text-sm text-ink-muted hover:text-ink lg:text-white/70 lg:hover:text-white"
      >
        התנתקות
      </button>
    </form>
  );

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* Desktop sidebar. In RTL, the first flex child sits on the right. */}
      <aside className="hidden w-60 flex-none flex-col bg-night px-5 py-8 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <div className="px-4">
          <Logo href="/dashboard" tone="lime" />
        </div>
        <nav aria-label="ניווט ראשי">
          <AppNav newRequestHref={newRequestHref} />
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-4">
          <span dir="ltr" className="truncate text-end text-xs text-night-muted">
            {user?.email}
          </span>
          {signOut}
        </div>
      </aside>

      {/* Phone / tablet top bar. */}
      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-2 lg:hidden">
        <Logo href="/dashboard" />
        <nav aria-label="ניווט ראשי" className="flex items-center gap-4">
          <Link
            href="/settings/payout"
            className="flex min-h-11 items-center text-sm text-ink-muted hover:text-ink"
          >
            אימייל תשלום
          </Link>
          {signOut}
        </nav>
      </header>

      <div className="flex min-w-0 flex-1 flex-col">
        {freelancer && !freelancer.paypal_email && (
          <Link
            href="/settings/payout"
            className="mx-5 mt-2 rounded-2xl bg-amber-tint px-4 py-3 text-center text-sm font-medium text-amber hover:opacity-80 lg:mx-10 lg:mt-8"
          >
            יש להוסיף אימייל תשלום ב-PayPal לפני יצירת בקשות ←
          </Link>
        )}

        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-6 lg:px-10 lg:py-10">
          {children}
        </main>

        <footer className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 text-center text-xs text-ink-faint lg:px-10">
          <SiteFooter />
        </footer>
      </div>
    </div>
  );
}
