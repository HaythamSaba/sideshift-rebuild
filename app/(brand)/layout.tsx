import { requireRole } from "@/lib/auth";
import { AppShell } from "@/components/shared/app-shell";

export default async function BrandLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireRole("brand");
  return <AppShell profile={profile}>{children}</AppShell>;
}
