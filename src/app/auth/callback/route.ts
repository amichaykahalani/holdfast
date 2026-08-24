import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// @supabase/ssr defaults to the PKCE flow (see createBrowserClient/
// createServerClient), so email confirmation links redirect here with a
// `code` param after Supabase's own /verify endpoint validates the token —
// this is what exchanges that code for an actual session.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
    // Most commonly a missing/mismatched PKCE code_verifier cookie — e.g.
    // the link was opened in an in-app browser (Mail, etc.) that doesn't
    // share cookies with the browser the user started the flow in.
    console.error("[auth/callback] exchangeCodeForSession failed:", error.message);
  }

  // Signup confirmation failing still leaves the account created (only
  // auto-login fails), so /login's message reassures rather than alarms.
  // A failed/expired recovery link is a genuinely different situation —
  // send it back to request a new one instead.
  const failureUrl = next.startsWith("/reset-password")
    ? "/reset-password?error=link_failed"
    : "/login?error=confirm_failed";
  return NextResponse.redirect(`${origin}${failureUrl}`);
}
