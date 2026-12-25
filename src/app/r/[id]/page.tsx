import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { startCheckout, approveRequest, disputeRequest } from "./actions";
import { PublicRequestView, type PublicRequest } from "./view";
import type { Viewport } from "next";

// Matches the page's dark background, so the browser chrome on phones
// blends in instead of showing a light bar above it.
export const viewport: Viewport = {
  themeColor: "#0b1f17",
};

export default async function PublicRequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paypal_pending?: string }>;
}) {
  const { id } = await params;
  const { paypal_pending: paypalPending } = await searchParams;
  const admin = createAdminClient();
  const { data: request } = await admin
    .from("payment_requests")
    .select(
      "id, freelancer_id, title, description, amount_cents, currency, review_window_hours, status, submission_note, submitted_at, review_deadline, dispute_reason",
    )
    .eq("id", id)
    .maybeSingle<PublicRequest & { freelancer_id: string }>();

  if (!request) notFound();

  // Only the freelancer's display name is shown to the client — never
  // their email or payout details.
  const { data: freelancer } = await admin
    .from("freelancers")
    .select("name")
    .eq("id", request.freelancer_id)
    .maybeSingle<{ name: string | null }>();

  return (
    <PublicRequestView
      request={request}
      freelancerName={freelancer?.name?.trim() || null}
      paypalPending={Boolean(paypalPending)}
      checkoutAction={startCheckout.bind(null, request.id)}
      approveAction={approveRequest.bind(null, request.id)}
      disputeAction={disputeRequest.bind(null, request.id)}
    />
  );
}
