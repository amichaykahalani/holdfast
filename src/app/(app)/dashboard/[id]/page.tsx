import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBaseUrl } from "@/lib/base-url";
import { markSubmitted } from "./actions";
import { RequestDetailView } from "./view";
import type { PaymentRequest } from "@/types/payment-request";

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: request } = await supabase
    .from("payment_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle<PaymentRequest>();

  if (!request) notFound();

  const baseUrl = await getBaseUrl();

  return (
    <RequestDetailView
      request={request}
      shareUrl={`${baseUrl}/r/${request.id}`}
      markSubmittedAction={markSubmitted.bind(null, request.id)}
    />
  );
}
