"use client";

import { useActionState } from "react";
import { limeButton, primaryButton } from "@/lib/ui";

export interface ActionState {
  error: string | null;
}

export const initialActionState: ActionState = { error: null };

// useActionState (not a manual onClick + startTransition + try/catch) is
// what makes this play nicely with actions that call redirect() — React's
// own form-action dispatch cooperates with Next's redirect-via-throw
// mechanism. A manually invoked startTransition doesn't get that
// cooperation: the redirect still completes (Next's action-fetch layer
// detects it independently), but React's transition machinery also treats
// the re-thrown NEXT_REDIRECT as a stray transition error and reports it
// to the console (surfaced as a generic "error in Server Components
// render" — minified error #441) — harmless, but a confusing false alarm
// on a client-facing page.
export function ActionButton({
  action,
  label,
  pendingLabel,
  tone = "light",
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  label: string;
  pendingLabel: string;
  tone?: "light" | "dark";
}) {
  const [state, formAction, isPending] = useActionState(
    action,
    initialActionState,
  );

  return (
    <form action={formAction}>
      <button
        type="submit"
        disabled={isPending}
        className={`${tone === "dark" ? limeButton : primaryButton} w-full`}
      >
        {isPending ? pendingLabel : label}
      </button>
      {state.error && (
        <p
          role="alert"
          className={`mt-3 text-sm ${tone === "dark" ? "rounded-2xl bg-clay-tint px-4 py-3 text-clay" : "text-clay"}`}
        >
          {state.error}
        </p>
      )}
    </form>
  );
}
