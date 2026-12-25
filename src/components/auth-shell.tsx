import { Logo } from "@/components/logo";
import { SiteFooter } from "@/components/site-footer";

// Frame for the signed-out account pages (login, signup, password reset):
// the logo, one white card centered on the page, and the legal links.
export function AuthShell({
  children,
  center = false,
}: {
  children: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col items-center px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <Logo />
      <main
        className={`my-auto w-full max-w-sm rounded-[1.75rem] bg-white p-6 sm:p-8 ${center ? "text-center" : ""}`}
      >
        {children}
      </main>
      <footer className="mt-8 text-center text-xs text-ink-faint">
        <SiteFooter />
      </footer>
    </div>
  );
}
