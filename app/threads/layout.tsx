import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { AppShell } from "@/components/shared/app-shell";

// Threads are shared between the two participants, so this route lives outside
// the (brand) / (creator) groups and admits either role.
export default async function ThreadsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  return <AppShell profile={profile}>{children}</AppShell>;
}
