import { createClient } from "@/lib/supabase/server";
import { inputClass, labelClass, primaryButton } from "@/lib/ui";

export default async function PayoutSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: freelancer } = await supabase
    .from("freelancers")
    .select("paypal_email")
    .eq("id", user!.id)
    .single();

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-[1.75rem] font-extrabold tracking-tight text-ink sm:text-3xl">
        אימייל תשלום
      </h1>
      <p className="mt-2 text-[0.9375rem] text-ink-muted">
        כספים ששוחררו יישלחו לאימייל הזה דרך PayPal Payouts. הוא לא חייב
        להיות כבר משויך לחשבון PayPal קיים — אם לא, למקבל/ת יש 30 יום
        להירשם ולקבל את התשלום.
      </p>

      <form
        action="/api/settings/payout"
        method="POST"
        className="mt-6 flex flex-col gap-4 rounded-[1.75rem] bg-white p-6 sm:p-7"
      >
        <label className={labelClass}>
          אימייל PayPal
          <input
            name="paypal_email"
            type="email"
            dir="ltr"
            required
            defaultValue={freelancer?.paypal_email ?? ""}
            placeholder="you@example.com"
            className={`${inputClass} text-end`}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-clay">
            {error}
          </p>
        )}
        <button
          type="submit"
          className={`${primaryButton} w-full sm:w-auto sm:self-start`}
        >
          שמירה
        </button>
      </form>
    </div>
  );
}
