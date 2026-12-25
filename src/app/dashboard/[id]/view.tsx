import {
  formatCents,
  platformFeeCents,
  estimatedPaypalFeeCents,
} from "@/lib/fee";
import { reviewWindowLabel } from "@/lib/status";
import { card, inputClass, nightCard, primaryButton } from "@/lib/ui";
import { StatusChip } from "@/components/status-chip";
import { CopyLink } from "@/components/copy-link";
import { CountdownTimer } from "@/components/countdown-timer";
import type { PaymentRequest } from "@/types/payment-request";

// The freelancer's view of one request. Presentational only — page.tsx
// loads the row and binds the action.
export function RequestDetailView({
  request,
  shareUrl,
  markSubmittedAction,
}: {
  request: PaymentRequest;
  shareUrl: string;
  markSubmittedAction: (formData: FormData) => Promise<void>;
}) {
  const feeCents = platformFeeCents(request.amount_cents);
  // Actual fee once PayPal has reported it on the capture, estimate before.
  const paypalFeeIsEstimate = request.paypal_fee_cents === null;
  const paypalFeeCents =
    request.paypal_fee_cents ?? estimatedPaypalFeeCents(request.amount_cents);
  const payoutCents = Math.max(
    request.amount_cents - feeCents - paypalFeeCents,
    0,
  );

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="min-w-0 break-words text-[1.75rem] font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
          {request.title}
        </h1>
        <StatusChip status={request.status} />
      </div>

      {request.description && (
        <p className="-mt-1 text-[0.9375rem] text-ink-muted">
          {request.description}
        </p>
      )}

      <div className={nightCard}>
        <p className="text-[0.9375rem] text-white/85">
          {paypalFeeIsEstimate ? "תקבלו בערך" : "תקבלו"}
        </p>
        <p className="mt-3 font-sans text-5xl font-black tabular-nums tracking-tight text-lime">
          {formatCents(payoutCents, request.currency)}
        </p>
        <dl className="mt-6 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-t border-night-line pt-5 font-sans text-[0.9375rem] tabular-nums">
          <dt className="text-white/75">הלקוח משלם</dt>
          <dd className="text-white">
            {formatCents(request.amount_cents, request.currency)}
          </dd>
          <dt className="text-white/75">עמלת Kept</dt>
          <dd className="text-white">
            − {formatCents(feeCents, request.currency)}
          </dd>
          <dt className="text-white/75">
            {paypalFeeIsEstimate ? "עמלת PayPal (הערכה)" : "עמלת PayPal"}
          </dt>
          <dd className="text-white">
            − {paypalFeeIsEstimate && "כ-"}
            {formatCents(paypalFeeCents, request.currency)}
          </dd>
          <dt className="text-white/75">תקופת בדיקה</dt>
          <dd className="text-white">
            {reviewWindowLabel(request.review_window_hours)}
          </dd>
        </dl>
      </div>

      <div className={card}>
        <h2 className="text-lg font-bold text-ink">קישור לתשלום</h2>
        <p className="mt-1 text-sm text-ink-muted">
          שלחו את הקישור ללקוח — לא נדרש חשבון מהצד שלו.
        </p>
        <div className="mt-4">
          <CopyLink url={shareUrl} />
        </div>
      </div>

      {request.status === "funded" && (
        <form action={markSubmittedAction} className={card}>
          <h2 className="text-lg font-bold text-ink">הגשת העבודה</h2>
          <p className="mt-1 text-sm text-ink-muted">
            מתחיל את תקופת הבדיקה של{" "}
            {reviewWindowLabel(request.review_window_hours)}. אפשר לצרף קישור
            או הערה עבור הלקוח.
          </p>
          <label className="mt-4 block">
            <span className="sr-only">קישור או הערה ללקוח</span>
            <textarea
              name="submission_note"
              rows={3}
              placeholder="למשל https://your-delivery-link.com"
              className={inputClass}
            />
          </label>
          <button type="submit" className={`${primaryButton} mt-4 w-full sm:w-auto`}>
            סימון כהוגש
          </button>
        </form>
      )}

      {request.status === "work_submitted" && request.review_deadline && (
        <div className={card}>
          <h2 className="text-lg font-bold text-ink">ממתין לאישור הלקוח</h2>
          {request.submission_note && (
            <p className="mt-2 whitespace-pre-line break-words text-sm text-ink-muted">
              {request.submission_note}
            </p>
          )}
          <div className="mt-4">
            <CountdownTimer
              deadline={request.review_deadline}
              submittedAt={request.submitted_at ?? undefined}
              totalHours={request.review_window_hours}
            />
          </div>
        </div>
      )}

      {request.status === "disputed" && (
        <div className="rounded-[1.75rem] bg-clay-tint p-6 sm:p-7">
          <h2 className="text-lg font-bold text-clay">
            במחלוקת — הוקפא לבדיקה ידנית
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            הלקוח דיווח על בעיה. הכספים יישארו מוחזקים עד להחלטה של Kept.
          </p>
          {request.dispute_reason && (
            <p className="mt-3 text-sm text-ink">{request.dispute_reason}</p>
          )}
        </div>
      )}
    </div>
  );
}
