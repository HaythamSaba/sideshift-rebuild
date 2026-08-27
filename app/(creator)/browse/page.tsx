import { requireRole } from "@/lib/auth";
import { getOpenBriefs } from "@/lib/queries/browse";
import { getApplicationsByCreator } from "@/lib/queries/applications";
import { INDUSTRIES, PLATFORMS, type Industry, type Platform } from "@/lib/types";
import { FilterBar } from "@/components/creator/filter-bar";
import { BrowseBriefCard } from "@/components/creator/browse-brief-card";
import { EmptyState } from "@/components/shared/empty-state";

function pick<T extends string>(value: string | undefined, allowed: readonly T[]) {
  return value && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined;
}

export const metadata = { title: "Browse campaigns" };

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ platform?: string; industry?: string }>;
}) {
  const profile = await requireRole("creator");
  const sp = await searchParams;
  const platform = pick<Platform>(sp.platform, PLATFORMS);
  const industry = pick<Industry>(sp.industry, INDUSTRIES);

  const [briefs, applications] = await Promise.all([
    getOpenBriefs({ platform, industry }),
    getApplicationsByCreator(profile.id),
  ]);
  const appliedIds = new Set(applications.map((a) => a.brief_id));
  const filtered = Boolean(platform || industry);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Browse campaigns
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Real brands hiring right now. Apply once — get hired by multiple
          brands.
        </p>
      </div>

      <FilterBar />

      {briefs.length === 0 ? (
        <EmptyState
          title={filtered ? "No campaigns match those filters" : "No open campaigns right now"}
          body={
            filtered
              ? "Try clearing a filter — new campaigns are posted often."
              : "Check back soon. Brands post new campaigns regularly."
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {briefs.map((brief) => (
            <BrowseBriefCard
              key={brief.id}
              brief={brief}
              applied={appliedIds.has(brief.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
