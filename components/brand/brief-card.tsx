import { LinkCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usd, shortDate } from "@/lib/format";
import {
  INDUSTRY_LABELS,
  PLATFORM_LABELS,
  type Brief,
  type BriefStatus,
} from "@/lib/types";

const statusTone: Record<BriefStatus, "green" | "zinc"> = {
  open: "green",
  closed: "zinc",
  archived: "zinc",
};

export function BriefCard({ brief }: { brief: Brief }) {
  return (
    <LinkCard href={`/briefs/${brief.id}`} className="p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
          {brief.title}
        </h3>
        <Badge tone={statusTone[brief.status]}>{brief.status}</Badge>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
        <span>{PLATFORM_LABELS[brief.platform]}</span>
        <span aria-hidden>·</span>
        <span>{INDUSTRY_LABELS[brief.industry]}</span>
        <span aria-hidden>·</span>
        <span>{usd(brief.budget_total)} budget</span>
      </div>
      <p className="mt-2 text-xs text-zinc-400">
        Posted {shortDate(brief.created_at)}
      </p>
    </LinkCard>
  );
}
