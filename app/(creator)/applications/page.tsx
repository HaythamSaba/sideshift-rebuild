import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getApplicationsByCreator } from "@/lib/queries/applications";
import { usd, shortDate } from "@/lib/format";
import { INDUSTRY_LABELS, PLATFORM_LABELS } from "@/lib/types";
import { LinkCard } from "@/components/ui/card";
import { ApplicationStatusBadge } from "@/components/creator/status-badge";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata = { title: "My applications" };

export default async function ApplicationsPage() {
  const profile = await requireRole("creator");
  const applications = await getApplicationsByCreator(profile.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">My applications</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Apply once, get hired by multiple brands. Approved applications open a
          thread with the brand.
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          body="Browse open campaigns and apply — brands usually review within a couple of days."
          action={{ href: "/browse", label: "Browse campaigns" }}
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const brief = app.brief;
            const href = app.match_id
              ? `/threads/${app.match_id}`
              : brief
                ? `/browse/${brief.id}`
                : "/browse";
            return (
              <LinkCard
                key={app.id}
                href={href}
                className="flex items-start justify-between gap-3 p-4"
              >
                <div>
                  <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                    {brief?.title ?? "Campaign removed"}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-500">
                    {brief?.brand?.display_name ?? "—"}
                    {brief ? (
                      <>
                        {" · "}
                        {PLATFORM_LABELS[brief.platform]}
                        {" · "}
                        {INDUSTRY_LABELS[brief.industry]}
                        {" · "}
                        {usd(brief.budget_total)}
                      </>
                    ) : null}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Applied {shortDate(app.created_at)}
                    {app.rate ? ` · asked ${usd(app.rate)}` : ""}
                    {app.match_id ? " · open thread →" : ""}
                  </p>
                </div>
                <ApplicationStatusBadge status={app.status} />
              </LinkCard>
            );
          })}
        </div>
      )}

      <p className="text-sm text-zinc-500">
        Looking for more?{" "}
        <Link href="/browse" className="underline underline-offset-2">
          Browse campaigns
        </Link>
      </p>
    </div>
  );
}
