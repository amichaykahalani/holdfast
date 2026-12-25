import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Per-request memoised lookups. The shared AppShell layout and the page under
// it both need the signed-in user and their freelancer row; cache() makes
// those one Supabase round trip each per request instead of one per caller.
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

export const getCurrentFreelancer = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("freelancers")
    .select("name, paypal_email")
    .eq("id", user.id)
    .maybeSingle<{ name: string | null; paypal_email: string | null }>();
  return data;
});
