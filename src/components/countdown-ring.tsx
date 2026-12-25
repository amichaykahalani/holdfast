"use client";

import { useEffect, useState } from "react";

// The big round countdown on the client's page: the lime arc is the share
// of the review window that's still left, the figure is the time left in
// its largest whole unit.
function bigFigure(ms: number): { value: string; unit: string } {
  const hours = ms / 3600_000;
  if (hours >= 48) return { value: String(Math.floor(hours / 24)), unit: "ימים" };
  if (hours >= 24) return { value: "יום", unit: "אחד" };
  if (hours >= 1) return { value: String(Math.floor(hours)), unit: "שעות" };
  return { value: String(Math.max(Math.ceil(ms / 60_000), 1)), unit: "דקות" };
}

const SIZE = 220;
const STROKE = 16;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CountdownRing({
  deadline,
  submittedAt,
  totalHours,
}: {
  deadline: string;
  submittedAt?: string;
  totalHours: number;
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timeout = setTimeout(tick, 0);
    const interval = setInterval(tick, 30_000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  const deadlineMs = new Date(deadline).getTime();
  const totalMs = totalHours * 3600_000;
  const startMs = submittedAt
    ? new Date(submittedAt).getTime()
    : deadlineMs - totalMs;
  // Until mounted (server render), draw just the empty track — avoids a
  // server/client mismatch on a time-dependent value.
  const remainingMs = now === null ? 0 : Math.max(deadlineMs - now, 0);
  const fraction =
    now === null ? 0 : Math.min(remainingMs / (deadlineMs - startMs || totalMs), 1);
  const figure = now !== null && remainingMs > 0 ? bigFigure(remainingMs) : null;

  return (
    <div className="relative mx-auto aspect-square w-52 sm:w-56">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-full w-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className="stroke-night-line"
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
          className="stroke-lime"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {now === null ? null : figure ? (
          <>
            <span className="text-3xl font-extrabold text-white">
              {figure.value} {figure.unit}
            </span>
            <span className="mt-1 text-lg font-bold text-white">
              לשחרור אוטומטי
            </span>
          </>
        ) : (
          <span className="px-8 text-lg font-bold text-white">
            תקופת הבדיקה הסתיימה
          </span>
        )}
      </div>
    </div>
  );
}
