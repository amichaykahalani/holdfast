import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Service-role client — server-only, bypasses RLS. Used for the public
// /r/[id] read path (SPEC.md §12) and for every write to payment_requests
// and escrow_events, which have no client write policies (migration 0006) —
// so each caller must check the session, ownership and status transition
// itself. The `server-only` import makes a Client Component import of this
// a build error.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
