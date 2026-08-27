import { redirect } from "next/navigation";
import { getProfile, homePathForRole } from "@/lib/auth";

// Role router: logged-out users go to login, logged-in users to their home.
// (The marketing homepage is intentionally out of scope for this rebuild.)
export default async function RootPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  redirect(homePathForRole(profile.role));
}
