import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getBriefById } from "@/lib/queries/briefs";
import { getApplicantsForBrief } from "@/lib/queries/applications";
import { setBriefStatusAction } from "@/lib/actions/briefs";
import { usd, shortDate } from "@/lib/format";
import { INDUSTRY_LABELS, PLATFORM_LABELS } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApplicantRow } from "@/components/brand/applicant-row";
import { EmptyState } from "@/components/shared/empty-state";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ briefId: string }>;
}) {
  const { briefId } = await params;
  const brief = await getBriefById(briefId);
  return { title: brief?.title ?? "Campaign" };
}

export default async function BriefDetailPage({
  params,
}: {
  params: Promise<{ briefId: string }>;
}) {
  const profile = await requireRole("brand");
  const { briefId } = await params;
  const brief = await getBriefById(briefId);

  if (!brief || brief.brand_id !== profile.id) notFound();

  const applicants = await getApplicantsForBrief(briefId);
  const approvedCount = applicants.filter(
    (a) => a.status === "approved",
  ).length;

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
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-zinc-500">
            Posted {shortDate(brief.created_at)}
            {brief.status === "closed"
              ? " · closed to new applications"
              : ""}
          </p>
          <form action={setBriefStatusAction}>
            <input type="hidden" name="briefId" value={brief.id} />
            <input
              type="hidden"
              name="status"
              value={brief.status === "open" ? "closed" : "open"}
            />
            <Button type="submit" size="sm" variant="secondary">
              {brief.status === "open" ? "Close campaign" : "Reopen campaign"}
            </Button>
          </form>
        </div>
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

      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Applicants{applicants.length ? ` (${applicants.length})` : ""}
          </h2>
          {approvedCount > 0 ? (
            <span className="text-sm text-zinc-500">
              {approvedCount} approved
            </span>
          ) : null}
        </div>

        {applicants.length === 0 ? (
          <EmptyState
            title="No applicants yet"
            body="Vetted creators usually start applying within 24 hours of a campaign going live."
          />
        ) : (
          <div className="space-y-3">
            {applicants.map((applicant) => (
              <ApplicantRow key={applicant.id} applicant={applicant} />
            ))}
          </div>
        )}
      </div>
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
