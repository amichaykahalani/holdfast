import Link from "next/link";
import { Logo } from "@/components/logo";
import { SiteFooter } from "@/components/site-footer";
import { primaryButton } from "@/lib/ui";
import { formatCentsShort } from "@/lib/fee";

const STEPS = [
  {
    title: "יצירת בקשה",
    body: "כותרת, היקף העבודה, סכום, וחלון זמן לשחרור אוטומטי.",
  },
  {
    title: "הלקוח משלם",
    body: "פותחים קישור ומשלמים דרך PayPal — בלי צורך בחשבון.",
  },
  {
    title: "מקבלים תשלום",
    body: "עם האישור, או אוטומטית כשהזמן נגמר.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-2 sm:px-8">
        <Logo href={null} />
        <nav className="flex items-center gap-2 text-sm sm:gap-4">
          <Link
            href="/login"
            className="flex min-h-11 items-center px-2 font-medium text-ink-muted hover:text-ink"
          >
            התחברות
          </Link>
          <Link
            href="/signup"
            className="inline-flex min-h-11 items-center rounded-full bg-night px-5 font-bold text-white hover:bg-accent-hover"
          >
            הרשמה
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 sm:px-8">
        <section className="grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p dir="ltr" className="whitespace-nowrap text-end text-lg font-medium text-ink-muted">
              Your money is{" "}
              <span className="rounded-md bg-lime px-1.5 font-black text-night">
                Kept
              </span>
              .
            </p>
            <h1 className="mt-4 text-balance text-[2.5rem] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-6xl">
              קבלו תשלום בלי לרדוף אחרי חשבוניות.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
              Kept מחזיקה את כספי הלקוח בנאמנות עד לאישור העבודה — או משחררת
              אותם אוטומטית כשתקופת הבדיקה מסתיימת. בלי חוזים, בלי טפסי בנק,
              ובלי צורך בחשבון ללקוח.
            </p>
            <Link href="/signup" className={`${primaryButton} mt-8 w-full sm:w-auto sm:px-10`}>
              התחילו בחינם
            </Link>
          </div>

          {/* Illustration of the freelancer dashboard — sample figures, not
              live data, so it's hidden from screen readers. */}
          <div aria-hidden="true" className="mx-auto w-full max-w-sm select-none">
            <div className="rounded-[2.25rem] bg-white/60 p-3 shadow-[0_30px_60px_-30px_rgba(11,31,23,0.35)] ring-1 ring-line">
              <div className="rounded-[1.75rem] bg-night p-6 text-white">
                <p className="text-sm text-white/80">מוחזק עבורך כרגע</p>
                <p className="mt-3 font-sans text-5xl font-black tabular-nums tracking-tight text-lime">
                  {formatCentsShort(135_000)}
                </p>
                <p className="mt-3 text-sm text-white/80">2 עסקאות פעילות</p>
              </div>
              <div className="mt-3 rounded-[1.75rem] bg-white p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-bold text-ink">עיצוב לוגו</span>
                  <span className="font-sans tabular-nums text-ink">{formatCentsShort(50_000)}</span>
                </div>
                <p className="mt-1 text-sm text-ink-muted">ממתין לאישור הלקוח</p>
              </div>
              <div className="mt-3 rounded-[1.75rem] bg-white p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-bold text-ink">עריכת וידאו</span>
                  <span className="font-sans tabular-nums text-ink">{formatCentsShort(85_000)}</span>
                </div>
                <p className="mt-1 text-sm text-ink-muted">
                  בעבודה · נשארו 4 ימים
                </p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="sr-only">
            איך זה עובד
          </h2>
          <ol className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-[1.75rem] bg-white p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime font-sans text-base font-black text-night">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">{step.title}</h3>
                <p className="mt-1 text-[0.9375rem] text-ink-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <p className="mt-4 rounded-[1.75rem] bg-night p-6 text-[0.9375rem] leading-relaxed text-white/85 sm:mt-6 sm:p-8 sm:text-base">
          התשלום נקלט בחשבון העסקי של Kept ב-PayPal, מוחזק עד אישור העבודה
          או סיום תקופת הבדיקה, ומשוחרר לפרילנסר. סליקת הכרטיס מתבצעת על ידי
          PayPal — Kept לא שומרת פרטי כרטיס אשראי.
        </p>

        <section className="mt-12 rounded-[1.75rem] bg-white p-6 sm:mt-16 sm:p-8">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            שאלות נפוצות
          </h2>
          <div className="mt-4 flex flex-col divide-y divide-line">
            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-bold text-ink">
                מה קורה אם הלקוח לא מגיב?
                <FaqChevron />
              </summary>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                אם הלקוח לא מאשר את העבודה תוך תקופת הבדיקה שנקבעה (24
                שעות, 3 ימים, או 7 ימים), הכסף משוחרר אוטומטית לפרילנסר.
                אין צורך לרדוף אחרי אישור ידני.
              </p>
            </details>
            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-bold text-ink">
                יש הגבלת סכום לבקשה?
                <FaqChevron />
              </summary>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                כן. הסכום המינימלי לבקשה הוא ₪20, ובשלב הנוכחי של השירות
                הסכום המקסימלי לבקשה הוא ₪5,000.
              </p>
            </details>
            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-bold text-ink">
                כמה זה עולה?
                <FaqChevron />
              </summary>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                Kept גובה עמלה של 1% מסכום הבקשה (עם מינימום קטן שמשתנה לפי
                הסכום). בנוסף PayPal גובה עמלת סליקה על התשלום. שתי העמלות
                מנוכות מהסכום שהפרילנסר מקבל — הלקוח משלם בדיוק את הסכום
                שסוכם. כשיוצרים בקשה רואים מראש הערכה של הסכום שיתקבל.
              </p>
            </details>
            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-bold text-ink">
                מה קורה אם יש בעיה בתשלום מול PayPal?
                <FaqChevron />
              </summary>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                אם התשלום נכשל, אפשר פשוט לנסות שוב — זה קורה מול PayPal
                ולא דורש התערבות שלנו. אם הבעיה נמשכת, ניתן לפנות אלינו
                ונבדוק את המקרה לגופו.
              </p>
            </details>
            <details className="group py-5">
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-bold text-ink">
                למה לא פשוט לבקש מקדמה?
                <FaqChevron />
              </summary>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                מקדמה מגנה רק מפני אי-תשלום, לא מפני מחלוקת על איכות
                העבודה — ברגע שהכסף עבר, אין עליו יותר שליטה. ב-Kept
                הסכום המלא מוחזק עד לאישור העבודה, כך ששני הצדדים מוגנים.
              </p>
            </details>
          </div>
        </section>
      </main>

      <footer className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 text-center text-xs text-ink-faint">
        <SiteFooter />
        <p className="mt-1">תשלומים מאובטחים על ידי PayPal</p>
      </footer>
    </div>
  );
}

function FaqChevron() {
  return (
    <svg
      className="h-5 w-5 flex-none rounded-full bg-lime p-0.5 text-night transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 7.5L10 12.5L15 7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
