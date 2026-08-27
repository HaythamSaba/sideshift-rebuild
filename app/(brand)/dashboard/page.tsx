import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getBriefsByBrand, summarizeBriefs } from "@/lib/queries/briefs";
import { usd } from "@/lib/format";
import { StatTile } from "@/components/brand/stat-tile";
import { BriefCard } from "@/components/brand/brief-card";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "Campaigns" };

export default async function BrandDashboardPage() {
  const profile = await requireRole("brand");
  const briefs = await getBriefsByBrand(profile.id);
  const stats = summarizeBriefs(briefs);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Campaigns</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Vetted creators apply to your campaigns. You pick the best and
            approve in a few clicks.
          </p>
        </div>
        <Link
          href="/briefs/new"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          Launch a campaign
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Campaigns" value={stats.total} />
        <StatTile label="Open" value={stats.open} hint="Accepting applications" />
        <StatTile
          label="Applicants"
          value={stats.applicants}
          hint="Across open campaigns"
        />
        <StatTile
          label="Committed budget"
          value={usd(stats.budget)}
          hint="Across open campaigns"
        />
      </div>

      {briefs.length === 0 ? (
        <EmptyState
          title="No campaigns yet"
          body="Launch your first campaign and vetted creators start applying — usually within 24 hours."
          action={{ href: "/briefs/new", label: "Launch a campaign" }}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {briefs.map((brief) => (
            <BriefCard key={brief.id} brief={brief} />
          ))}
        </div>
      )}
    </div>
  );
}
