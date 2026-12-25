// Request amount limits, in shekels. Enforced both in the new-request form
// and server-side in POST /api/payment-requests. The maximum is a
// pilot-phase cap — raise it here; it only applies to newly created requests.
export const MIN_REQUEST_AMOUNT_SHEKELS = 20;
export const MAX_REQUEST_AMOUNT_SHEKELS = 5_000;

// SPEC.md §7: platform fee = 1% of the amount, with a tiered minimum that
// scales with the request size instead of one flat floor:
//   < ₪100        -> ₪1 minimum
//   ₪100 - ₪500    -> ₪3 minimum
//   ₪500 - ₪1000   -> ₪7 minimum
//   > ₪1000       -> no minimum, just 1%
// Each tier's ceiling is exactly where 1% overtakes that tier's minimum
// (₪300 and ₪700), so the fee curve has no discontinuity at those points.
export function platformFeeCents(amountCents: number): number {
  const raw = Math.round(amountCents * 0.01);
  if (amountCents > 100_000) return raw;

  const minimumCents =
    amountCents < 10_000 ? 100 : amountCents < 50_000 ? 300 : 700;
  return Math.max(raw, minimumCents);
}

// DISPLAY-ONLY estimate of PayPal's processing fee on the client's payment,
// shown to the freelancer before the client pays. (PayPal's Payouts fee is
// not deducted from the freelancer — it isn't known until after the payout,
// so Kept absorbs it.) The amount actually deducted on
// release is the real fee PayPal reports on the capture
// (payment_requests.paypal_fee_cents — see src/lib/release.ts), never this.
// TODO: fill in from Kept's actual PayPal pricing.
export const PAYPAL_FEE_ESTIMATE = {
  percent: 3.9,
  fixedCents: 120,
};

export function estimatedPaypalFeeCents(amountCents: number): number {
  // Rounded up — it's an estimate, better to slightly over- than under-state.
  return (
    Math.ceil((amountCents * PAYPAL_FEE_ESTIMATE.percent) / 100) +
    PAYPAL_FEE_ESTIMATE.fixedCents
  );
}

// Parses a PayPal money string ("12.34") into integer cents without going
// through floating point. Returns null for anything that isn't a plain
// non-negative amount with at most 2 decimals (ILS has 2).
export function moneyStringToCents(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

export function formatCents(cents: number, currency = "ils"): string {
  // he-IL, not en-US: puts the ₪ symbol after the number ("2,000.00 ₪"),
  // which is how it actually reads in Hebrew — en-US would put it first.
  return new Intl.NumberFormat("he-IL", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

// Same as formatCents, but drops the ".00" on whole amounts ("1,350 ₪") —
// for big display figures. Amounts with agorot keep both decimals.
export function formatCentsShort(cents: number, currency = "ils"): string {
  if (cents % 100 !== 0) return formatCents(cents, currency);
  return new Intl.NumberFormat("he-IL", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
