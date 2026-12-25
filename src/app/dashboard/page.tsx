import { createClient } from "@/lib/supabase/server";
import { DashboardOverview } from "./overview";
import type { PaymentRequest } from "@/types/payment-request";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: freelancer } = await supabase
    .from("freelancers")
    .select("name, paypal_email")
    .eq("id", user!.id)
    .single();
  const { data: requests } = await supabase
    .from("payment_requests")
    .select("id, title, amount_cents, currency, status, review_deadline")
    .order("created_at", { ascending: false })
    .returns<
      Pick<
        PaymentRequest,
        "id" | "title" | "amount_cents" | "currency" | "status" | "review_deadline"
      >[]
    >();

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
