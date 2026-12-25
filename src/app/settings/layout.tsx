import { AppShell } from "@/components/app-shell";

// Same frame as /dashboard — this page used to render with no navigation.
export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
