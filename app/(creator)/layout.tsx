import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/shared/app-shell";

export default async function CreatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireRole("creator");
  return <AppShell profile={profile}>{children}</AppShell>;
}
