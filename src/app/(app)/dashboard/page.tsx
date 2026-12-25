import { createClient } from "@/lib/supabase/server";
import { getCurrentFreelancer } from "@/lib/session";
import { DashboardOverview } from "./overview";
import type { PaymentRequest } from "@/types/payment-request";

export default async function DashboardPage() {
  const supabase = await createClient();
  // RLS already limits payment_requests to the signed-in freelancer, so the
  // list doesn't have to wait for the user lookup — both run in parallel.
  const [freelancer, { data: requests }] = await Promise.all([
    getCurrentFreelancer(),
    supabase
    .from("payment_requests")
    .select("id, title, amount_cents, currency, status, review_deadline")
    .order("created_at", { ascending: false })
    .returns<
      Pick<
        PaymentRequest,
        "id" | "title" | "amount_cents" | "currency" | "status" | "review_deadline"
      >[]
    >(),
  ]);

  return (
    <DashboardOverview
      name={freelancer?.name ?? null}
      requests={requests ?? []}
      newRequestHref={
        freelancer?.paypal_email ? "/dashboard/new" : "/settings/payout"
      }
      // eslint-disable-next-line react-hooks/purity
      now={Date.now()}
    />
  );
}
