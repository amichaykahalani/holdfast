"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function markSubmitted(requestId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // payment_requests has no client write policy (migration 0006), so the
  // update below uses the service-role client — which bypasses RLS, so
  // ownership is checked explicitly here and again in the UPDATE's filter.
  const admin = createAdminClient();
  const { data: request } = await admin
    .from("payment_requests")
    .select("review_window_hours")
    .eq("id", requestId)
    .eq("freelancer_id", user.id)
    .maybeSingle();

  if (!request) throw new Error("הבקשה לא נמצאה.");

  const submissionNote = String(formData.get("submission_note") ?? "").trim();
  const now = new Date();
  const reviewDeadline = new Date(
    now.getTime() + request.review_window_hours * 3600_000,
  );

  const { data: updated, error } = await admin
    .from("payment_requests")
    .update({
      status: "work_submitted",
      submitted_at: now.toISOString(),
      review_deadline: reviewDeadline.toISOString(),
      submission_note: submissionNote || null,
    })
    .eq("id", requestId)
    .eq("freelancer_id", user.id)
    .eq("status", "funded")
    .select("id");

  if (error) throw new Error(error.message);
  if (!updated || updated.length === 0) {
    throw new Error("הבקשה אינה ממתינה כרגע למסירה.");
  }

  await admin.from("escrow_events").insert({
    payment_request_id: requestId,
    event_type: "submitted",
  });

  // Drop prefetched copies of the dashboard so the new status shows at once.
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/${requestId}`);
}
