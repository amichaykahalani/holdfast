import type { PaymentRequestStatus } from "@/types/payment-request";

export const STATUS_LABELS: Record<PaymentRequestStatus, string> = {
  draft: "טיוטה",
  awaiting_payment: "ממתין לתשלום",
  funded: "מומן",
  work_submitted: "בבדיקה",
  approved: "אושר",
  auto_released: "שוחרר אוטומטית",
  disputed: "במחלוקת",
  resolved_release: "טופל — שוחרר",
  resolved_refund: "טופל — הוחזר",
  paid_out: "שולם",
  refunded: "הוחזר",
};

// Statuses where the client's money is currently held by Kept on the
// freelancer's behalf (paid in, not yet paid out or refunded).
export const HELD_STATUSES: PaymentRequestStatus[] = [
  "funded",
  "work_submitted",
  "disputed",
  "approved",
  "auto_released",
  "resolved_release",
];

// Statuses where the request still needs something to happen.
export const ACTIVE_STATUSES: PaymentRequestStatus[] = [
  "awaiting_payment",
  ...HELD_STATUSES,
];

// One short line describing where a request stands, from the freelancer's
// side, for the dashboard list.
export function freelancerStatusLine(
  status: PaymentRequestStatus,
  reviewDeadline: string | null,
  now: number,
): string {
  switch (status) {
    case "awaiting_payment":
      return "ממתין לתשלום מהלקוח";
    case "funded":
      return "שולם · בעבודה";
    case "work_submitted": {
      if (!reviewDeadline) return "ממתין לאישור הלקוח";
      const hoursLeft = (new Date(reviewDeadline).getTime() - now) / 3600_000;
      if (hoursLeft <= 0) return "ממתין לאישור הלקוח · השחרור בדרך";
      if (hoursLeft >= 48) {
        return `ממתין לאישור הלקוח · נשארו ${Math.floor(hoursLeft / 24)} ימים`;
      }
      if (hoursLeft >= 24) return "ממתין לאישור הלקוח · נשאר יום";
      return `ממתין לאישור הלקוח · נשארו ${Math.max(Math.floor(hoursLeft), 1)} שעות`;
    }
    case "disputed":
      return "במחלוקת · בבדיקה ידנית";
    case "approved":
    case "auto_released":
    case "resolved_release":
      return "אושר · ההעברה אליך בדרך";
    case "paid_out":
      return "הועבר אליך";
    case "refunded":
    case "resolved_refund":
      return "הוחזר ללקוח";
    default:
      return STATUS_LABELS[status];
  }
}

export function reviewWindowLabel(hours: number): string {
  if (hours === 24) return "24 שעות";
  if (hours % 24 === 0) return `${hours / 24} ימים`;
  return `${hours} שעות`;
}
