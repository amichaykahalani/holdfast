import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NewRequestForm } from "./new-request-form";
import { primaryButton } from "@/lib/ui";

export default async function NewRequestPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: freelancer } = await supabase
    .from("freelancers")
    .select("paypal_email")
    .eq("id", user!.id)
    .single();

  if (!freelancer?.paypal_email) {
    return (
      <div className="mx-auto max-w-lg rounded-[1.75rem] bg-white p-8 text-center">
        <h1 className="text-xl font-extrabold text-ink">
          יש להוסיף אימייל תשלום ב-PayPal קודם
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          נדרש אימייל תשלום שמור לפני יצירת בקשה — אחרת לא יהיה לאן לשחרר את
          הכספים.
        </p>
        <Link
          href="/settings/payout"
          className={`${primaryButton} mt-6`}
        >
          הוספת אימייל תשלום
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-[1.75rem] font-extrabold tracking-tight text-ink sm:text-3xl">
        קישור תשלום חדש
      </h1>
      <NewRequestForm />
    </div>
  );
}
