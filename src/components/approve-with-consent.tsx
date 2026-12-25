"use client";

import { useState, useActionState } from "react";
import { RELEASE_CONSENT_TEXT } from "@/lib/consent";
import { initialActionState, type ActionState } from "./action-button";
import { limeButton } from "@/lib/ui";

// Same useActionState + <form action> pattern as ActionButton (see the
// comment there on why this matters for redirect()-throwing actions) — kept
// as a separate component rather than extending ActionButton, since the
// checkbox-gated consent flow only applies to this one Approve button.
// Styled for the dark client page, the only place it appears.
export function ApproveWithConsent({
  action,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const [checked, setChecked] = useState(false);
  const [state, formAction, isPending] = useActionState(
    action,
    initialActionState,
  );

  return (
    <form action={formAction}>
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-night-soft p-4 text-sm text-white/90">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="mt-0.5 h-5 w-5 flex-none accent-lime"
        />
        <span>
          {RELEASE_CONSENT_TEXT}
          <span className="mt-1 block font-semibold text-white">
            אני מאשר/ת את האמור לעיל
          </span>
        </span>
      </label>

      <input type="hidden" name="consent_text" value={RELEASE_CONSENT_TEXT} />

      <button
        type="submit"
        disabled={!checked || isPending}
        className={`${limeButton} mt-4 w-full`}
      >
        {isPending ? "משחררים…" : "מאשר/ת, אפשר לשחרר את התשלום"}
      </button>
      {state.error && (
        <p role="alert" className="mt-3 rounded-2xl bg-clay-tint px-4 py-3 text-sm text-clay">
          {state.error}
        </p>
      )}
    </form>
  );
}
