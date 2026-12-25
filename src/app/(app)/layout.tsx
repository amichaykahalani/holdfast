import { AppShell } from "@/components/app-shell";

// One shared frame for every signed-in page (/dashboard/*, /settings/*).
// Being a single layout, it stays mounted when moving between those pages,
// so the sidebar never re-renders and only the content area swaps.
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
