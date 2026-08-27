import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getOpenBriefById } from "@/lib/queries/browse";
import { getCreatorApplicationForBrief } from "@/lib/queries/applications";
import { usd, shortDate } from "@/lib/format";
import {
  APPLICATION_STATUS_LABELS,
  INDUSTRY_LABELS,
  PLATFORM_LABELS,
} from "@/lib/types";
import { Card } from "@/components/ui/card";
import { ApplyForm } from "@/components/creator/apply-form";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ briefId: string }>;
}) {
  const { briefId } = await params;
  const brief = await getOpenBriefById(briefId);
  return { title: brief?.title ?? "Campaign" };
}

export default async function BrowseBriefPage({
  params,
}: {
  params: Promise<{ briefId: string }>;
}) {
  const profile = await requireRole("creator");
  const { briefId } = await params;
  const brief = await getOpenBriefById(briefId);

  if (!brief || brief.status !== "open") notFound();

  const existing = await getCreatorApplicationForBrief(profile.id, briefId);
  const brandName =
    brief.brand?.company_name || brief.brand?.display_name || "A brand";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/browse"
          className="text-sm text-zinc-500 underline underline-offset-2"
        >
          ← Browse campaigns
        </Link>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">
          {brief.title}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          {brandName} · Posted {shortDate(brief.created_at)}
        </p>
      </div>

      <Card className="divide-y divide-zinc-100 dark:divide-zinc-800">
        <Row label="Platform" value={PLATFORM_LABELS[brief.platform]} />
        <Row label="Industry" value={INDUSTRY_LABELS[brief.industry]} />
        <Row label="Total budget" value={usd(brief.budget_total)} />
        <Row
          label="Rate per creator"
          value={brief.budget_per_creator ? usd(brief.budget_per_creator) : "—"}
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

      {existing ? (
        <Card className="bg-blue-50/40 p-4 text-sm dark:bg-blue-950/10">
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {APPLICATION_STATUS_LABELS[existing.status]}
          </span>
          <span className="text-zinc-500">
            {" "}
            — you applied {shortDate(existing.created_at)}.{" "}
            <Link href="/applications" className="underline underline-offset-2">
              View your applications
            </Link>
          </span>
        </Card>
      ) : (
        <ApplyForm briefId={brief.id} />
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right text-zinc-900 dark:text-zinc-100">{value}</span>
    </div>
  );
}
