"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  platformFeeCents,
  estimatedPaypalFeeCents,
  formatCents,
  MIN_REQUEST_AMOUNT_SHEKELS,
  MAX_REQUEST_AMOUNT_SHEKELS,
} from "@/lib/fee";
import { inputClass, labelClass, primaryButton } from "@/lib/ui";

const REVIEW_WINDOW_OPTIONS = [
  { hours: 24, label: "24 שעות" },
  { hours: 72, label: "3 ימים" },
  { hours: 168, label: "7 ימים" },
];

export function NewRequestForm() {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const amountShekels = Number(amount);
  const hasValidAmount = Number.isFinite(amountShekels) && amountShekels > 0;
  const isBelowMinimum =
    hasValidAmount && amountShekels < MIN_REQUEST_AMOUNT_SHEKELS;
  const isAboveMaximum =
    hasValidAmount && amountShekels > MAX_REQUEST_AMOUNT_SHEKELS;
  const isOutOfRange = isBelowMinimum || isAboveMaximum;
  const amountCents = hasValidAmount ? Math.round(amountShekels * 100) : 0;
  const feeCents = hasValidAmount ? platformFeeCents(amountCents) : 0;
  const paypalFeeCents = hasValidAmount ? estimatedPaypalFeeCents(amountCents) : 0;
  const estimatedPayoutCents = Math.max(
    amountCents - feeCents - paypalFeeCents,
    0,
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (isOutOfRange) return;
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/payment-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.get("title"),
          description: formData.get("description"),
          amount: formData.get("amount"),
          review_window_hours: formData.get("review_window_hours"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "משהו השתבש.");
        setSubmitting(false);
        return;
      }
      router.push(`/dashboard/${data.id}`);
      // Drop the prefetched dashboard list so the new request appears on it.
      router.refresh();
    } catch {
      setError("משהו השתבש.");
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 flex flex-col gap-5 rounded-[1.75rem] bg-white p-6 sm:p-7"
    >
      <label className={labelClass}>
        כותרת
        <input
          name="title"
          type="text"
          required
          placeholder="עיצוב מחדש של דף הנחיתה"
          className={inputClass}
        />
      </label>

      <label className={labelClass}>
        תיאור / היקף העבודה
        <textarea
          name="description"
          rows={4}
          placeholder="מה כלול בבקשה הזו"
          className={inputClass}
        />
      </label>

      <label className={labelClass}>
        סכום (₪)
        <input
          name="amount"
          type="number"
          inputMode="decimal"
          required
          step="0.01"
          max={MAX_REQUEST_AMOUNT_SHEKELS}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={inputClass}
        />
      </label>

      {isBelowMinimum ? (
        <p className="-mt-3 text-sm text-clay">
          סכום הבקשה המינימלי הוא ₪{MIN_REQUEST_AMOUNT_SHEKELS}.
        </p>
      ) : isAboveMaximum ? (
        <p className="-mt-3 text-sm text-clay">
          בשלב הזה סכום הבקשה המקסימלי הוא ₪
          {MAX_REQUEST_AMOUNT_SHEKELS.toLocaleString("he-IL")}.
        </p>
      ) : (
        hasValidAmount && (
          <div className="-mt-1 rounded-2xl bg-night p-5 text-white">
            <p className="text-sm text-white/80">תקבלו בערך</p>
            <p className="mt-1 font-sans text-3xl font-black tabular-nums text-lime">
              {formatCents(estimatedPayoutCents)}
            </p>
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-night-line pt-3 font-sans text-sm tabular-nums">
              <dt className="text-white/75">הלקוח משלם</dt>
              <dd>{formatCents(amountCents)}</dd>
              <dt className="text-white/75">עמלת Kept (1%, מינימום לפי הסכום)</dt>
              <dd>− {formatCents(feeCents)}</dd>
              <dt className="text-white/75">עמלת סליקה של PayPal (הערכה)</dt>
              <dd>− כ-{formatCents(paypalFeeCents)}</dd>
            </dl>
            <p className="mt-3 text-xs text-night-muted">
              זו הערכה. עמלת PayPal בפועל נקבעת על ידי PayPal ותנוכה בשחרור.
            </p>
          </div>
        )
      )}

      <label className={labelClass}>
        תקופת בדיקה
        <select
          name="review_window_hours"
          defaultValue={72}
          className={inputClass}
        >
          {REVIEW_WINDOW_OPTIONS.map((opt) => (
            <option key={opt.hours} value={opt.hours}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>

      {error && (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || isOutOfRange}
        className={`${primaryButton} mt-1 w-full`}
      >
        {submitting ? "יוצרים…" : "יצירת קישור תשלום"}
      </button>
    </form>
  );
}
