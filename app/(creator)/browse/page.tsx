import { requireRole } from "@/lib/auth";

// M2 fills this in with the open-brief list + platform/industry filters.
export default async function BrowseBriefsPage() {
  const profile = await requireRole("creator");

  return (
    <div className="space-y-2">
      <h1 className="text-xl font-semibold tracking-tight">Browse briefs</h1>
      <p className="text-sm text-zinc-500">
        Signed in as {profile.display_name}. Open briefs from brands will show up
        here once M2 lands.
      </p>
    </div>
  );
}
