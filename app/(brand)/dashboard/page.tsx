import { requireRole } from "@/lib/auth";

// M1 fills this in with the brief list + stat tiles. M0 stub just proves the
// brand shell + role guard render for an authenticated brand.
export default async function BrandDashboardPage() {
  const profile = await requireRole("brand");

  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold tracking-tight">Briefs</h1>
      <p className="text-sm text-zinc-500">
        Signed in as {profile.display_name}. Your campaign briefs will show up
        here once M1 lands.
      </p>
    </div>
  );
}
