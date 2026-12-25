import { paypalFetch } from "@/lib/paypal/client";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendOpsAlert } from "@/lib/alerts";
import {
  checkRelease,
  type PayPalOrderDetails,
  type ReleaseBlockReason,
} from "@/lib/release-checks";
import type { PaymentRequest } from "@/types/payment-request";

type ReleaseTrigger = "approved" | "auto_released";
type BlockReason =
  | "payouts_disabled"
  | "freelancer_no_payout_email"
  | ReleaseBlockReason;
type ReleaseResult =
  | { ok: true }
  | {
      ok: false;
      reason: "not_eligible" | BlockReason | "payout_request_failed";
    };

interface PayPalPayoutResponse {
  batch_header: { payout_batch_id: string; batch_status: string };
}

// Emergency switch: payouts are only ever sent when PAYOUTS_ENABLED is
// exactly "true". Unset, empty, or anything else means OFF.
export function payoutsEnabled(): boolean {
  return process.env.PAYOUTS_ENABLED === "true";
}

// Every reason a claimed release stops short of a payout. The row stays at
// approved/auto_released for manual follow-up (resetting it to
// work_submitted re-runs the release); the escrow_events row is the record
// and the email alert is the nudge.
async function blockRelease(
  request: PaymentRequest,
  reason: BlockReason,
  details: Record<string, unknown> = {},
): Promise<ReleaseResult> {
  const admin = createAdminClient();
  await admin.from("escrow_events").insert({
    payment_request_id: request.id,
    event_type: "release_blocked",
    metadata: { reason, ...details },
  });

  await sendOpsAlert(
    `[Kept] release_blocked: ${reason}`,
    [
      `Request: ${request.id}`,
      `Title: ${request.title}`,
      `Amount: ${request.amount_cents} ${request.currency}`,
      `Status: ${request.status}`,
      `Reason: ${reason}`,
      `Details: ${JSON.stringify(details)}`,
    ].join("\n"),
  );

  return { ok: false, reason };
}

// Shared by the client's Approve action and the cron sweep (SPEC.md §7) —
// this function IS the idempotency boundary. The conditional single-row
// UPDATE below is atomic/row-locked in Postgres, so it doubles as both the
// "is this still work_submitted" check and the claim, in one step: whichever
// caller's UPDATE actually matches wins, the other sees zero rows back.
//
// Unlike a Stripe Transfer, a PayPal Payout only tells us PENDING here —
// the real outcome arrives later via webhook (see
// src/app/api/webhooks/paypal/route.ts), which is what actually writes
// `paid_out`. `ok: true` from this function means "payout requested",
// not "money has moved".
export async function releaseFunds(
  requestId: string,
  trigger: ReleaseTrigger,
): Promise<ReleaseResult> {
  const admin = createAdminClient();

  const { data: claimed } = await admin
    .from("payment_requests")
    .update({ status: trigger })
    .eq("id", requestId)
    .eq("status", "work_submitted")
    .select("*")
    .maybeSingle<PaymentRequest>();

  if (!claimed) return { ok: false, reason: "not_eligible" };

  // Log before calling PayPal (§7).
  await admin.from("escrow_events").insert({
    payment_request_id: requestId,
    event_type: trigger,
  });

  // Checked before any PayPal call at all.
  if (!payoutsEnabled()) {
    return blockRelease(claimed, "payouts_disabled");
  }

  const { data: freelancer } = await admin
    .from("freelancers")
    .select("paypal_email")
    .eq("id", claimed.freelancer_id)
    .single();

  if (!freelancer?.paypal_email) {
    return blockRelease(claimed, "freelancer_no_payout_email");
  }

  // Read PayPal's own record of the payment rather than trusting the row:
  // the capture must exist, belong to this request, and match amount_cents
  // exactly, and its actual fee is what gets deducted (the freelancer bears
  // PayPal's fee on the client's payment, on top of Kept's platform fee).
  let order: PayPalOrderDetails | null = null;
  if (claimed.paypal_order_id) {
    try {
      order = await paypalFetch<PayPalOrderDetails>(
        `/v2/checkout/orders/${claimed.paypal_order_id}`,
      );
    } catch (err) {
      return blockRelease(claimed, "capture_unavailable", {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const check = checkRelease(claimed, order);
  if (!check.ok) {
    return blockRelease(claimed, check.reason, check.details);
  }

  if (claimed.paypal_fee_cents === null) {
    await admin
      .from("payment_requests")
      .update({ paypal_fee_cents: check.paypalFeeCents })
      .eq("id", requestId)
      .is("paypal_fee_cents", null);
  }

  try {
    const payout = await paypalFetch<PayPalPayoutResponse>(
      "/v1/payments/payouts",
      {
        method: "POST",
        // PayPal's sender_batch_id is a *permanent* dedup key on their
        // side — reusing it (e.g. requestId alone) would make a request
        // un-retryable forever, including via the deliberate manual
        // reset-to-work_submitted recovery path used elsewhere in this
        // app. The real duplicate-payout guard is the atomic claim above
        // (only one caller ever reaches this point per approval), so this
        // just needs to avoid an exact same-instant collision.
        headers: { "PayPal-Request-Id": `payout-${requestId}-${Date.now()}` },
        body: JSON.stringify({
          sender_batch_header: {
            sender_batch_id: `${requestId}-${Date.now()}`,
            email_subject: "You've been paid via Kept",
          },
          items: [
            {
              recipient_type: "EMAIL",
              receiver: freelancer.paypal_email,
              sender_item_id: requestId,
              note: "Payment released via Kept",
              amount: {
                value: (check.payoutCents / 100).toFixed(2),
                currency: claimed.currency.toUpperCase(),
              },
            },
          ],
        }),
      },
    );

    await admin.from("escrow_events").insert({
      payment_request_id: requestId,
      event_type: "payout_requested",
      metadata: {
        payout_batch_id: payout.batch_header.payout_batch_id,
        amount_cents: check.payoutCents,
        fee_cents: check.platformFeeCents,
        paypal_fee_cents: check.paypalFeeCents,
      },
    });

    return { ok: true };
  } catch (err) {
    await admin.from("escrow_events").insert({
      payment_request_id: requestId,
      event_type: "release_failed",
      metadata: { error: err instanceof Error ? err.message : String(err) },
    });
    return { ok: false, reason: "payout_request_failed" };
  }
}
