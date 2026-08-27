import { LinkCard } from "@/components/ui/card";
import { usd } from "@/lib/format";
import { INDUSTRY_LABELS, PLATFORM_LABELS } from "@/lib/types";
import type { BriefWithBrand } from "@/lib/queries/browse";

export function BrowseBriefCard({
  brief,
  applied,
}: {
  brief: BriefWithBrand;
  applied?: boolean;
}) {
  const brandName =
    brief.brand?.company_name || brief.brand?.display_name || "A brand";

  return (
    <LinkCard href={`/browse/${brief.id}`} className="flex flex-col gap-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
            {brief.title}
          </h3>
          <p className="text-sm text-zinc-500">{brandName}</p>
        </div>
        {applied ? (
          <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
            Applied
          </span>
        ) : null}
      </div>
      {brief.description ? (
        <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-300">
          {brief.description}
        </p>
      ) : null}
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm text-zinc-500">
        <span>{PLATFORM_LABELS[brief.platform]}</span>
        <span aria-hidden>·</span>
        <span>{INDUSTRY_LABELS[brief.industry]}</span>
        <span aria-hidden>·</span>
        <span className="font-medium text-zinc-700 dark:text-zinc-300">
          {usd(brief.budget_total)}
          {brief.budget_per_creator
            ? ` · ${usd(brief.budget_per_creator)}/creator`
            : ""}
        </span>
      </div>
    </LinkCard>
  );
}
