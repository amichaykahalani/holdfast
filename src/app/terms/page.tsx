import { Logo } from "@/components/logo";
import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "תנאי שימוש — Kept",
};

export default function TermsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-2 sm:px-8">
        <Logo />
        <BackLink />
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
        <h1 className="text-[2rem] font-extrabold tracking-tight text-ink sm:text-4xl">
          תנאי שימוש
        </h1>
        <p className="mt-2 text-sm text-ink-faint">
          עודכן לאחרונה: 15 באוקטובר 2026
        </p>

        <div className="mt-6 flex flex-col gap-7 rounded-[1.75rem] bg-white p-6 text-[0.9375rem] leading-relaxed text-ink-muted sm:p-10 [&_h2]:text-lg [&_h2]:font-bold">
          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              מה זה Kept
            </h2>
            <p>
              Kept הוא שירות שמחבר בין פרילנסרים ללקוחות שלהם, ומחזיק
              תשלומים בנאמנות עד לאישור העבודה. התשלום של הלקוח נקלט בחשבון
              העסקי של Kept ב-PayPal, מוחזק שם עד אישור העבודה או סיום
              תקופת הבדיקה, ומשוחרר משם לפרילנסר. סליקת הכרטיס מתבצעת על
              ידי PayPal — Kept לא שומרת פרטי כרטיס אשראי.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              איך זה עובד
            </h2>
            <p>
              פרילנסר יוצר בקשת תשלום עם כותרת, סכום, ותקופת בדיקה. הלקוח
              מקבל קישור ומשלם דרך PayPal — בלי צורך ליצור חשבון. הכסף
              מוחזק עד שהלקוח מאשר את העבודה, או עד שתקופת הבדיקה מסתיימת
              ואז הוא משוחרר אוטומטית.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              עמלות
            </h2>
            <p>
              Kept גובה עמלה של 1% מסכום הבקשה, עם מינימום שמשתנה לפי
              הגודל: ₪1 לבקשות מתחת ל-₪100, ₪3 לבקשות בין ₪100–500, ₪7
              לבקשות בין ₪500–1000, וללא מינימום מעל ₪1000. העמלה מנוכה
              מהתשלום לפרילנסר — הלקוח משלם את הסכום המלא שסוכם. סכום
              מינימלי לבקשה: ₪20.
            </p>
            <p className="mt-3">
              בנוסף לעמלת Kept, PayPal גובה עמלת סליקה על התשלום של הלקוח.
              גם עמלה זו מנוכה מהסכום שהפרילנסר מקבל, לפי הסכום ש-PayPal
              גבתה בפועל. זו עמלה של PayPal עצמה, לא של Kept, והגובה שלה
              נקבע לפי התנאים של PayPal. בזמן יצירת בקשה מוצגת לפרילנסר
              הערכה של הסכום שיקבל — ההערכה אינה מחייבת. את עמלת ההעברה
              של PayPal על שליחת הכסף לפרילנסר Kept משלמת כיום בעצמה, והיא
              לא מנוכה מהפרילנסר.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              סכומי בקשה
            </h2>
            <p>
              הסכום המינימלי לבקשה הוא ₪20. בשלב הנוכחי של השירות הסכום
              המקסימלי לבקשה הוא ₪5,000. אנחנו עשויים לשנות את התקרה בהמשך —
              שינוי כזה יחול רק על בקשות חדשות.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              מחלוקות
            </h2>
            <p>
              אם הלקוח מדווח על בעיה, הכספים מוקפאים באופן מיידי ועוברים
              בדיקה ידנית על ידי צוות Kept. אנחנו מתחייבים לבדוק ולהגיב
              לכל מחלוקת תוך 48 שעות. שני הצדדים — הפרילנסר והלקוח —
              יכולים להציג את הצד שלהם לפני קבלת החלטה. אין כרגע תהליך
              אוטומטי לפתרון מחלוקות — כל מקרה נבדק לגופו. אנחנו עובדים על
              שיפור התהליך הזה ככל שהשירות גדל.
            </p>
            <p className="mt-3">
              כספים שבמחלוקת נשארים מוקפאים עד להחלטה. ההחלטה אם לשחרר את
              הכסף לפרילנסר או להחזיר אותו ללקוח מתקבלת על ידי Kept אחרי
              בדיקה ידנית של המקרה, על סמך מה שהצדדים הציגו ורישומי
              המערכת.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              החזרי תשלום (Chargebacks)
            </h2>
            <p>
              לפעמים לקוח פותח מחלוקת או מבקש החזר תשלום ישירות מול PayPal
              או מול חברת האשראי שלו, גם אחרי שהכסף כבר שוחרר. אם PayPal או
              גורם סולק אחר מנכים מ-Kept כסף בגלל מחלוקת או החזר תשלום על
              עבודה של פרילנסר, הפרילנסר מתחייב להחזיר ל-Kept את הסכום
              שנוכה. Kept רשאית לקזז את הסכום הזה מתשלומים עתידיים
              לפרילנסר.
            </p>
            <p className="mt-3">
              הפרילנסר והלקוח מסכימים שהרישומים במערכת של Kept — ובהם
              הגשת העבודה, אישור הלקוח, והמועדים שלהם — ישמשו כראיה
              למה שקרה בעסקה, כולל במחלוקת מול PayPal או מול חברת
              האשראי.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              למה לא מספיק לבקש מקדמה?
            </h2>
            <p>
              מקדמה של 50% מגנה רק מפני אי-תשלום, לא מפני מחלוקת על איכות
              העבודה — ברגע שהכסף עבר, אין עליו יותר שליטה. ב-Kept הסכום
              המלא מוחזק עד לאישור העבודה, כך ששני הצדדים מוגנים גם אם יש
              חילוקי דעות על התוצאה, לא רק אם מישהו לא משלם.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              אחריות
            </h2>
            <p>
              Kept היא פלטפורמה שמתווכת בין הצדדים ואינה צד להסכם העבודה
              עצמו. איננו יכולים להבטיח את איכות העבודה שסופקה, ואיננו
              אחראים למחלוקות על היקף או תוכן העבודה מעבר לתהליך הבדיקה
              הידנית המתואר לעיל.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              שינויים בתנאים
            </h2>
            <p>
              בשלב הזה של השירות ייתכנו שינויים בתנאים אלו מעת לעת. נעדכן
              אתכם דרך האתר או במייל במקרה של שינוי מהותי.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              פרטי המפעיל
            </h2>
            <p>
              השירות מופעל על ידי [שם מלא / שם העסק], עוסק מספר [מספר
              עוסק], [כתובת]. ליצירת קשר: [אימייל ליצירת קשר].
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              דין חל וסמכות שיפוט
            </h2>
            <p>
              על תנאים אלו ועל השימוש בשירות חלים חוקי מדינת ישראל.
              הסמכות הבלעדית בכל עניין הנוגע לתנאים או לשירות נתונה לבתי
              המשפט המוסמכים בעיר [עיר], ישראל.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-ink">
              יצירת קשר
            </h2>
            <p>
              לשאלות בנוגע לתנאים אלו, ניתן לפנות אלינו ב-
              <a
                href="mailto:support@kept.co.il"
                dir="ltr"
                className="font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4 hover:decoration-ink"
              >
                support@kept.co.il
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <footer className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 text-center text-xs text-ink-faint">
        <SiteFooter />
      </footer>
    </div>
  );
}
