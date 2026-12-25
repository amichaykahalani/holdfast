import { platformFeeCents, moneyStringToCents } from "@/lib/fee";

// Pure pre-payout checks for releaseFunds (src/lib/release.ts) — no I/O, so
// every money decision here is unit-testable without PayPal or Supabase.

interface PayPalMoney {
  currency_code?: string;
  value?: string;
}

export interface PayPalCapture {
  id?: string;
  status?: string;
  custom_id?: string;
  amount?: PayPalMoney;
  seller_receivable_breakdown?: { paypal_fee?: PayPalMoney };
}

export interface PayPalOrderDetails {
  id?: string;
  purchase_units?: {
    custom_id?: string;
    payments?: { captures?: PayPalCapture[] };
  }[];
}

export type ReleaseBlockReason =
  | "capture_unavailable"
  | "order_mismatch"
  | "amount_mismatch"
  | "paypal_fee_unknown"
  | "fees_exceed_amount";

export type ReleaseCheck =
  | {
      ok: true;
      payoutCents: number;
      platformFeeCents: number;
      paypalFeeCents: number;
    }
  | {
      ok: false;
      reason: ReleaseBlockReason;
      details: Record<string, unknown>;
    };

// PayPal's fee on a capture, in integer cents — from
// seller_receivable_breakdown.paypal_fee, which is present on COMPLETED
// captures (both the capture API response and the PAYMENT.CAPTURE.COMPLETED
// webhook resource). Null when it's missing, malformed, or in a different
// currency than the captured amount — callers must treat null as "unknown",
// never as zero.
export function paypalFeeCentsFromCapture(
  capture: PayPalCapture | null | undefined,
): number | null {
  const fee = capture?.seller_receivable_breakdown?.paypal_fee;
  if (!fee || !capture?.amount?.currency_code) return null;
  if (fee.currency_code?.toUpperCase() !== capture.amount.currency_code.toUpperCase()) {
    return null;
  }
  return moneyStringToCents(fee.value);
}

// Verifies, against PayPal's own record of the order, that the money we're
// about to pay out from actually arrived for *this* request and in *this*
// amount — so a payment_requests row that was altered after funding can
// never turn into a bigger payout than what was collected.
export function checkRelease(
  request: { id: string; amount_cents: number; currency: string },
  order: PayPalOrderDetails | null,
): ReleaseCheck {
  const unit = order?.purchase_units?.[0];
  const captures = unit?.payments?.captures ?? [];

  // intent: CAPTURE orders have exactly one capture. Anything else (none
  // yet, several, or refunded/reversed/pending) needs a human.
  if (
    !order ||
    order.purchase_units?.length !== 1 ||
    captures.length !== 1 ||
    captures[0].status !== "COMPLETED"
  ) {
    return {
      ok: false,
      reason: "capture_unavailable",
      details: {
        purchase_units: order?.purchase_units?.length ?? 0,
        capture_statuses: captures.map((c) => c.status ?? null),
      },
    };
  }

  const capture = captures[0];
  const customId = unit?.custom_id ?? capture.custom_id;
  if (customId !== request.id) {
    return {
      ok: false,
      reason: "order_mismatch",
      details: { order_custom_id: customId ?? null },
    };
  }

  const capturedCents = moneyStringToCents(capture.amount?.value);
  const capturedCurrency = capture.amount?.currency_code?.toUpperCase();
  if (
    capturedCents !== request.amount_cents ||
    capturedCurrency !== request.currency.toUpperCase()
  ) {
    return {
      ok: false,
      reason: "amount_mismatch",
      details: {
        db_amount_cents: request.amount_cents,
        db_currency: request.currency,
        captured_value: capture.amount?.value ?? null,
        captured_currency: capture.amount?.currency_code ?? null,
      },
    };
  }

  const paypalFeeCents = paypalFeeCentsFromCapture(capture);
  if (paypalFeeCents === null) {
    return {
      ok: false,
      reason: "paypal_fee_unknown",
      details: {
        paypal_fee: capture.seller_receivable_breakdown?.paypal_fee ?? null,
      },
    };
  }

  // All integer cents: the platform fee is already rounded to whole agorot
  // in platformFeeCents and PayPal's fee is parsed exactly from its decimal
  // string, so this subtraction is exact — no float rounding at payout time.
  const feeCents = platformFeeCents(request.amount_cents);
  const payoutCents = request.amount_cents - feeCents - paypalFeeCents;

  // Never send a zero or negative payout. Shouldn't happen above the ₪20
  // minimum, but if fees ever exceed the amount it's a manual decision.
  if (payoutCents <= 0) {
    return {
      ok: false,
      reason: "fees_exceed_amount",
      details: {
        amount_cents: request.amount_cents,
        fee_cents: feeCents,
        paypal_fee_cents: paypalFeeCents,
      },
    };
  }

  return {
    ok: true,
    payoutCents,
    platformFeeCents: feeCents,
    paypalFeeCents,
  };
}
