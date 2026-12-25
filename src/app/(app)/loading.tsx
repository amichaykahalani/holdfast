// Shown instantly inside the app frame while the next page's data loads.
// The sidebar/top bar come from the layout and stay on screen.
export default function Loading() {
  return (
    <div role="status" aria-label="טוען…" className="animate-pulse">
      <div className="h-8 w-48 rounded-full bg-ink/10" />
      <div className="mt-3 h-4 w-72 max-w-full rounded-full bg-ink/5" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="h-36 rounded-[1.75rem] bg-white" />
        <div className="h-36 rounded-[1.75rem] bg-white" />
      </div>
      <div className="mt-4 h-56 rounded-[1.75rem] bg-white" />
    </div>
  );
}
