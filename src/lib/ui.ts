// Shared Tailwind class strings for the few elements every page repeats,
// so buttons and inputs look the same everywhere.

// Inputs are text-base (16px), not text-sm: iOS Safari zooms the page in
// on focus for any input under 16px.
export const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus:ring-2 focus:ring-lime";

export const labelClass = "flex flex-col gap-1.5 text-sm font-medium text-ink";

const pill =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

// Primary action on a light surface.
export const primaryButton = `${pill} bg-night text-white hover:bg-accent-hover`;
// Primary action on a dark (night) surface.
export const limeButton = `${pill} bg-lime text-night hover:bg-lime-hover`;
// Secondary action, on either surface.
export const secondaryButton = `${pill} bg-white text-night ring-1 ring-inset ring-line hover:bg-paper`;

export const card = "rounded-[1.75rem] bg-white p-6 sm:p-7";
export const nightCard = "rounded-[1.75rem] bg-night p-6 text-white sm:p-7";

export const textLink =
  "font-semibold text-ink underline decoration-lime decoration-2 underline-offset-4 hover:decoration-ink";
