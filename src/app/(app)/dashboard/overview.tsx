import Link from "next/link";
import { formatCentsShort } from "@/lib/fee";
import {
  ACTIVE_STATUSES,
  HELD_STATUSES,
  freelancerStatusLine,
} from "@/lib/status";
import { primaryButton } from "@/lib/ui";
import type { PaymentRequest } from "@/types/payment-request";

type OverviewRequest = Pick<
  PaymentRequest,
  "id" | "title" | "amount_cents" | "currency" | "status" | "review_deadline"
>;

// Presentational only — the page loads the data. Kept separate so the
// layout can be checked with sample data without a signed-in session.
export function DashboardOverview({
  name,
  requests,
  newRequestHref,
  now,
}: {
  name: string | null;
  requests: OverviewRequest[];
  newRequestHref: string;
  now: number;
}) {
  const heldCents = requests
    .filter((r) => HELD_STATUSES.includes(r.status))
    .reduce((sum, r) => sum + r.amount_cents, 0);
  const activeCount = requests.filter((r) =>
    ACTIVE_STATUSES.includes(r.status),
  ).length;
  const awaitingApprovalCount = requests.filter(
    (r) => r.status === "work_submitted",
  ).length;
  const firstName = name?.trim().split(/\s+/)[0];

  return (
    // Bottom padding on phones keeps the last card clear of the fixed button.
    <div className="pb-28 lg:pb-0">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h1 className="text-balance text-[2rem] font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
          {firstName ? `שלום ${firstName},` : "שלום,"}
          <br className="lg:hidden" /> הכול תחת שליטה
        </h1>
        {/* Wrapper carries the visibility: putting "hidden" on the link
            itself would fight primaryButton's own display class. */}
        <div className="hidden lg:block">
          <Link href={newRequestHref} prefetch className={primaryButton}>
            + קישור תשלום חדש
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:mt-8 lg:grid-cols-3 lg:gap-4">
        <div className="rounded-[1.75rem] bg-night p-6 text-white sm:p-7">
          <p className="text-[0.9375rem] text-white/85">מוחזק עבורך כרגע</p>
          <p className="mt-4 font-sans text-5xl font-black tabular-nums tracking-tight text-lime sm:text-[3.5rem] lg:text-5xl">
            {formatCentsShort(heldCents)}
          </p>
          <p className="mt-4 text-[0.9375rem] text-white/85 lg:hidden">
            {activeCount === 1 ? "עסקה פעילה אחת" : `${activeCount} עסקאות פעילות`}
          </p>
        </div>
        <div className="hidden rounded-[1.75rem] bg-white p-7 lg:block">
          <p className="text-[0.9375rem] text-ink-muted">עסקאות פעילות</p>
          <p className="mt-4 font-sans text-5xl font-black tabular-nums text-ink">
            {activeCount}
          </p>
        </div>
        <div className="hidden rounded-[1.75rem] bg-lime p-7 lg:block">
          <p className="text-[0.9375rem] text-night/80">ממתין לאישור</p>
          <p className="mt-4 font-sans text-5xl font-black tabular-nums text-night">
            {awaitingApprovalCount}
          </p>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="mt-4 rounded-[1.75rem] bg-white p-8 text-center lg:mt-6">
          <h2 className="text-lg font-bold text-ink">עדיין אין בקשות</h2>
          <p className="mt-2 text-sm text-ink-muted">
            צרו את קישור התשלום הראשון שלכם ושלחו אותו ללקוח.
          </p>
        </div>
      ) : (
        <section className="mt-4 lg:mt-6 lg:rounded-[1.75rem] lg:bg-white lg:p-7">
          <h2 className="sr-only text-xl font-extrabold text-ink lg:not-sr-only">
            עסקאות
          </h2>
          <ul className="flex flex-col gap-3 lg:mt-3 lg:gap-0 lg:divide-y lg:divide-line lg:border-t lg:border-line">
            {requests.map((request) => (
              <li key={request.id}>
                <Link
                  href={`/dashboard/${request.id}`}
                  prefetch
                  className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1.5 rounded-[1.75rem] bg-white p-6 transition-colors hover:bg-lime-tint lg:grid-cols-[2fr_1fr_2fr] lg:rounded-none lg:bg-transparent lg:px-1 lg:py-5 lg:hover:bg-paper"
                >
                  <span className="min-w-0 break-words font-bold text-ink">
                    {request.title}
                  </span>
                  <span className="font-sans tabular-nums text-ink lg:text-start">
                    {formatCentsShort(request.amount_cents, request.currency)}
                  </span>
                  <span className="col-span-2 text-[0.9375rem] text-ink-muted lg:col-span-1 lg:text-end">
                    {freelancerStatusLine(
                      request.status,
                      request.review_deadline,
                      now,
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Phones: the main action lives at the bottom, within thumb reach. */}
      <div className="fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-paper via-paper/95 to-transparent px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6 lg:hidden">
        <Link href={newRequestHref} prefetch className={`${primaryButton} w-full`}>
          + קישור תשלום חדש
        </Link>
      </div>
    </div>
  );
}
