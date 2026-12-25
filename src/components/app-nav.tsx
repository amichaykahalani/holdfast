"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Sidebar links for the freelancer area (desktop). Client component only
// for usePathname, to highlight the current page.
export function AppNav({ newRequestHref }: { newRequestHref: string }) {
  const pathname = usePathname();
  const items = [
    { href: "/dashboard", label: "בית", active: pathname === "/dashboard" },
    {
      href: newRequestHref,
      label: "בקשה חדשה",
      active: pathname === "/dashboard/new",
    },
    {
      href: "/settings/payout",
      label: "אימייל תשלום",
      active: pathname.startsWith("/settings"),
    },
  ];

  return (
    <ul className="mt-10 flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.label}>
          <Link
            href={item.href}
            prefetch
            aria-current={item.active ? "page" : undefined}
            className={`block rounded-full px-4 py-2.5 text-[0.9375rem] transition-colors ${
              item.active
                ? "bg-night-soft font-bold text-lime"
                : "text-white/85 hover:bg-night-soft hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
