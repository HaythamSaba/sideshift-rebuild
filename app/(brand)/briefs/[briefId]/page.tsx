import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getBriefById } from "@/lib/queries/briefs";
import { usd, shortDate } from "@/lib/format";
import { INDUSTRY_LABELS, PLATFORM_LABELS } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function BriefDetailPage({
  params,
}: {
  params: Promise<{ briefId: string }>;
}) {
  const profile = await requireRole("brand");
  const { briefId } = await params;
  const brief = await getBriefById(briefId);

  if (!brief || brief.brand_id !== profile.id) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-sm text-zinc-500 underline underline-offset-2"
        >
          ← Campaigns
        </Link>
        <div className="mt-2 flex items-start justify-between gap-3">
          <h1 className="text-xl font-semibold tracking-tight">{brief.title}</h1>
          <Badge tone={brief.status === "open" ? "green" : "zinc"}>
            {brief.status}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-zinc-500">
          Posted {shortDate(brief.created_at)}
        </p>
      </div>

      <Card className="divide-y divide-zinc-100 dark:divide-zinc-800">
        <Row label="Platform" value={PLATFORM_LABELS[brief.platform]} />
        <Row label="Industry" value={INDUSTRY_LABELS[brief.industry]} />
        <Row label="Total budget" value={usd(brief.budget_total)} />
        <Row
          label="Target rate per creator"
          value={
            brief.budget_per_creator ? usd(brief.budget_per_creator) : "—"
          }
        />
        <Row
          label="Reference link"
          value={
            brief.reference_link ? (
              <a
                href={brief.reference_link}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                {brief.reference_link}
              </a>
            ) : (
              "—"
            )
          }
        />
      </Card>

      <div>
        <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          The brief
        </h2>
        <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300">
          {brief.description?.trim() || "No brief details were added."}
        </p>
      </div>

      <Card className="bg-blue-50/40 p-4 text-sm text-zinc-500 dark:bg-blue-950/10">
        Applicants show up here once creators start applying (M3).
      </Card>
    </div>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right text-zinc-900 dark:text-zinc-100">{value}</span>
    </div>
  );
}
