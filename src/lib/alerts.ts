import "server-only";

// Operator email alerts (currently: every release_blocked event), sent via
// Resend's REST API — raw fetch, same reasoning as src/lib/paypal/client.ts.
//
// Env: RESEND_API_KEY, ALERT_EMAIL_TO, ALERT_EMAIL_FROM (a sender on a
// domain verified in Resend). If any is missing the alert is logged to the
// console instead of sent.
//
// Never throws: an alert failing must not change the outcome of the money
// operation that triggered it — the escrow_events row is the record, the
// email is only the nudge to go look at it.
export async function sendOpsAlert(subject: string, body: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL_TO;
  const from = process.env.ALERT_EMAIL_FROM;

  if (!apiKey || !to || !from) {
    console.error(`[ops alert, email not configured] ${subject}\n${body}`);
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, text: body }),
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) {
      console.error(
        `[ops alert] send failed (${res.status}): ${await res.text()}\n${subject}\n${body}`,
      );
    }
  } catch (err) {
    console.error(`[ops alert] send failed: ${err}\n${subject}\n${body}`);
  }
}
