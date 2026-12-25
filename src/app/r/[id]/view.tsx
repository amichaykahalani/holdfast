import { formatCentsShort } from "@/lib/fee";
import { reviewWindowLabel } from "@/lib/status";
import { secondaryButton } from "@/lib/ui";
import { ActionButton, type ActionState } from "@/components/action-button";
import { ApproveWithConsent } from "@/components/approve-with-consent";
import { CountdownRing } from "@/components/countdown-ring";
import { Logo } from "@/components/logo";
import { SiteFooter } from "@/components/site-footer";
import type { PaymentRequest } from "@/types/payment-request";

export type PublicRequest = Pick<
  PaymentRequest,
  | "id"
  | "title"
  | "description"
  | "amount_cents"
  | "currency"
  | "review_window_hours"
  | "status"
  | "submission_note"
  | "submitted_at"
  | "review_deadline"
  | "dispute_reason"
>;

type FormAction = (
  state: ActionState,
  formData: FormData,
) => Promise<ActionState>;

// The client-facing page for one payment request (no account needed).
// Presentational only — page.tsx loads the row and binds the actions.
export function PublicRequestView({
  request,
  freelancerName,
  paypalPending,
  checkoutAction,
  approveAction,
  disputeAction,
}: {
  request: PublicRequest;
  freelancerName: string | null;
  paypalPending: boolean;
  checkoutAction: FormAction;
  approveAction: FormAction;
  disputeAction: (formData: FormData) => Promise<void>;
}) {
  const amount = formatCentsShort(request.amount_cents, request.currency);
  const windowLabel = reviewWindowLabel(request.review_window_hours);
  const status = request.status;
  const isReleased = [
    "approved",
    "auto_released",
    "resolved_release",
    "paid_out",
  ].includes(status);
  const isRefunded = status === "refunded" || status === "resolved_refund";

  const heading =
    status === "awaiting_payment" ? (
      <>
        משלמים עכשיו,
        <br />
        משחררים כשמאשרים
      </>
    ) : status === "funded" ? (
      "התשלום התקבל"
    ) : status === "work_submitted" ? (
      "העבודה הוגשה"
    ) : status === "disputed" ? (
      "הבעיה בבדיקה"
    ) : isReleased ? (
      "התשלום שוחרר"
    ) : isRefunded ? (
      "התשלום הוחזר"
    ) : (
      request.title
    );

  const detailRows = (
    <>
      <Row label="עבודה" value={request.title} />
      {freelancerName && <Row label="מאת" value={freelancerName} />}
      <Row label="תקופת בדיקה" value={`${windowLabel} מהמסירה`} />
    </>
  );

  return (
    <div className="flex flex-1 flex-col bg-night text-white">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 lg:max-w-6xl lg:px-10 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between">
          <Logo href={null} tone="lime" />
          <span className="text-xs text-night-muted">מאובטח על ידי PayPal</span>
        </header>

        <main className="flex flex-1 flex-col pt-8 lg:grid lg:grid-cols-2 lg:content-center lg:items-center lg:gap-x-20 lg:py-12">
          <section className="flex flex-col">
            <h1 className="text-balance text-[2rem] font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl xl:text-6xl">
              {heading}
            </h1>

            <div className="mt-8">
              {status === "work_submitted" && request.review_deadline ? (
                <CountdownRing
                  deadline={request.review_deadline}
                  submittedAt={request.submitted_at ?? undefined}
                  totalHours={request.review_window_hours}
                />
              ) : (
                <AmountRing amount={amount} dim={isRefunded} />
              )}
            </div>
          </section>

          <section className="flex flex-1 flex-col">
            {status === "work_submitted" ? (
              <div className="mt-8 rounded-[1.75rem] bg-white p-6 text-ink lg:mt-0">
                <Step done label="שולם" value={amount} />
                <Step done label="הוגש">
                  {request.submission_note && (
                    <SubmissionNote note={request.submission_note} />
                  )}
                </Step>
                <Step label="אישור" value="ממתין לך" />
              </div>
            ) : (
              <div className="mt-8 rounded-[1.75rem] bg-white p-6 text-ink lg:mt-0">
                {detailRows}
                {request.description && status === "awaiting_payment" && (
                  <p className="mt-4 border-t border-line pt-4 text-[0.9375rem] text-ink-muted">
                    {request.description}
                  </p>
                )}
                {status === "disputed" && request.dispute_reason && (
                  <p className="mt-4 border-t border-line pt-4 text-[0.9375rem] text-ink-muted">
                    <span className="block font-bold text-ink">ההערה שלכם</span>
                    {request.dispute_reason}
                  </p>
                )}
              </div>
            )}

            <p className="mt-5 text-[0.9375rem] leading-relaxed text-white/85">
              {status === "awaiting_payment"
                ? `התשלום מתבצע עכשיו ונקלט בחשבון ה-PayPal של Kept. הכסף מוחזק שם, ומשוחרר לפרילנסר רק כשתאשרו את העבודה — או אוטומטית ${windowLabel} אחרי המסירה.`
                : status === "funded"
                  ? "הכסף מוחזק אצל Kept. כשהעבודה תוגש היא תופיע בעמוד הזה, ותוכלו לאשר אותה או לדווח על בעיה."
                  : status === "work_submitted"
                    ? "אם הכול תקין, אשרו והתשלום ישוחרר לפרילנסר. אם לא תגיבו עד סוף תקופת הבדיקה, הוא ישוחרר אוטומטית."
                    : status === "disputed"
                      ? "הכספים נשארים מוחזקים ומוקפאים בזמן שצוות Kept בודק את המקרה ידנית. נחזור לשני הצדדים תוך 48 שעות."
                      : status === "paid_out"
                        ? "התשלום הועבר לפרילנסר. תודה!"
                        : isReleased
                          ? "התשלום בדרך לפרילנסר. תודה!"
                          : isRefunded
                            ? "הסכום הוחזר אליכם דרך PayPal."
                            : null}
            </p>

            <div className="mt-auto pt-8">
              {status === "awaiting_payment" &&
                (paypalPending ? (
                  <p
                    role="status"
                    className="rounded-2xl bg-night-soft px-4 py-4 text-center text-[0.9375rem] font-medium text-lime"
                  >
                    מאשרים את התשלום… רעננו בעוד כמה שניות.
                  </p>
                ) : (
                  <>
                    <ActionButton
                      action={checkoutAction}
                      label={`תשלום ${amount}`}
                      pendingLabel="מפנים ל-PayPal…"
                      tone="dark"
                    />
                    <p className="mt-3 text-center text-[0.8125rem] text-night-muted">
                      פרטי הכרטיס מוזנים בדף המאובטח של PayPal
                    </p>
                  </>
                ))}

              {status === "work_submitted" && request.review_deadline && (
                <div className="flex flex-col gap-3">
                  <ApproveWithConsent action={approveAction} />
                  <details className="group">
                    <summary
                      className={`${secondaryButton} w-full cursor-pointer`}
                    >
                      יש בעיה
                    </summary>
                    <form action={disputeAction} className="mt-3">
                      <label className="block text-sm font-medium text-white/90">
                        מה הבעיה בעבודה שהוגשה?
                        <textarea
                          name="reason"
                          required
                          rows={3}
                          className="mt-2 w-full rounded-2xl border-0 bg-white px-4 py-3 text-base text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-lime"
                        />
                      </label>
                      <p className="mt-2 text-[0.8125rem] text-night-muted">
                        הדיווח מקפיא את הכסף לבדיקה ידנית של Kept.
                      </p>
                      <button
                        type="submit"
                        className="mt-3 min-h-12 w-full rounded-full bg-clay px-6 py-3 text-base font-bold text-white hover:opacity-90"
                      >
                        שליחה וסימון כבמחלוקת
                      </button>
                    </form>
                  </details>
                </div>
              )}
            </div>

            <ul className="mt-10 flex flex-col gap-3 border-t border-night-line pt-6 text-[0.8125rem] text-night-muted">
              <li>
                <strong className="font-semibold text-white">
                  הכספים מוחזקים, לא מועברים.
                </strong>{" "}
                לפרילנסר/ית אין גישה לתשלום עד שתאשרו את העבודה, או עד שתקופת
                הבדיקה תסתיים.
              </li>
              <li>
                <strong className="font-semibold text-white">
                  אפשר לדווח על בעיה בכל שלב
                </strong>{" "}
                לפני האישור — זה מקפיא את הכספים לבדיקה ידנית.
              </li>
              <li>
                <strong className="font-semibold text-white">
                  Kept לא שומרת פרטי כרטיס.
                </strong>{" "}
                התשלום נקלט בחשבון ה-PayPal של Kept, וסליקת הכרטיס נעשית על ידי
                PayPal.
              </li>
            </ul>
          </section>

          <div className="mt-8 text-center lg:col-span-2 text-xs text-night-muted [&_a]:decoration-night-line">
            <SiteFooter />
          </div>
        </main>
      </div>
    </div>
  );
}

function AmountRing({
  amount,
  dim = false,
}: {
  amount: string;
  dim?: boolean;
}) {
  return (
    <div
      className={`mx-auto flex aspect-square w-52 items-center justify-center rounded-full border-[16px] sm:w-56 lg:w-72 lg:border-[20px] ${dim ? "border-night-line" : "border-lime"}`}
    >
      <span className="font-sans text-5xl font-black tabular-nums tracking-tight text-white lg:text-6xl">
        {amount}
      </span>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <span className="flex-none font-bold">{label}</span>
      <span className="min-w-0 break-words text-end text-ink-muted">
        {value}
      </span>
    </div>
  );
}

function Step({
  label,
  value,
  done = false,
  children,
}: {
  label: string;
  value?: string;
  done?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between gap-4">
        <span className="flex items-center gap-2 font-bold">
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 flex-none items-center justify-center rounded-full text-[0.6875rem] ${done ? "bg-night text-lime" : "bg-lime"}`}
          >
            {done ? "✓" : ""}
          </span>
          {label}
          <span className="sr-only">{done ? "(הושלם)" : "(ממתין)"}</span>
        </span>
        {value && (
          <span className="font-sans tabular-nums text-ink-muted">{value}</span>
        )}
      </div>
      {children}
    </div>
  );
}

function SubmissionNote({ note }: { note: string }) {
  return /^https?:\/\//.test(note) ? (
    <a
      href={note}
      dir="ltr"
      target="_blank"
      rel="noopener noreferrer"
      className="mt-1 block break-all ps-7 text-start text-sm font-medium text-ink underline decoration-lime decoration-2 underline-offset-4"
    >
      {note}
    </a>
  ) : (
    <p className="mt-1 whitespace-pre-line break-words ps-7 text-sm text-ink-muted">
      {note}
    </p>
  );
}
