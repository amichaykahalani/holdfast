// Dark placeholder matching the client payment page, shown while it loads.
export default function Loading() {
  return (
    <div className="flex flex-1 flex-col bg-night">
      <div
        role="status"
        aria-label="טוען…"
        className="mx-auto flex w-full max-w-md flex-1 animate-pulse flex-col px-5 pt-[max(1.5rem,env(safe-area-inset-top))] lg:max-w-6xl lg:px-10"
      >
        <div dir="ltr" className="self-start text-2xl font-black tracking-tight text-lime">
          Kept
        </div>
        <div className="mt-8 flex flex-col gap-8 lg:grid lg:flex-1 lg:grid-cols-2 lg:content-center lg:items-center lg:gap-x-20">
          <div>
            <div className="h-10 w-64 max-w-full rounded-full bg-night-soft lg:h-14" />
            <div className="mx-auto mt-8 aspect-square w-52 rounded-full border-[16px] border-night-soft sm:w-56 lg:w-72" />
          </div>
          <div>
            <div className="h-44 rounded-[1.75rem] bg-night-soft" />
            <div className="mt-8 h-12 rounded-full bg-night-soft" />
          </div>
        </div>
      </div>
    </div>
  );
}
