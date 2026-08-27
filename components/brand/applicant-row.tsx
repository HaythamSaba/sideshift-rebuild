import Link from "next/link";
import {
  approveApplicationAction,
  rejectApplicationAction,
} from "@/lib/actions/applications";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usd, shortDate } from "@/lib/format";
import { PLATFORM_LABELS } from "@/lib/types";
import type { Applicant } from "@/lib/queries/applications";

export function ApplicantRow({ applicant }: { applicant: Applicant }) {
  const c = applicant.creator;
  const name = c?.display_name ?? "Creator";
  const approved = applicant.status === "approved";
  const rejected = applicant.status === "rejected";

  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-zinc-900 dark:text-zinc-100">{name}</p>
          <p className="text-sm text-zinc-500">
            {c?.primary_platform ? `${PLATFORM_LABELS[c.primary_platform]} · ` : ""}
            Applied {shortDate(applicant.created_at)}
            {applicant.rate ? ` · asks ${usd(applicant.rate)}` : ""}
          </p>
        </div>
        {approved ? (
          <Badge tone="green">Approved</Badge>
        ) : rejected ? (
          <Badge tone="zinc">Declined</Badge>
        ) : (
          <Badge tone="neutral">Applied</Badge>
        )}
      </div>

      {applicant.pitch ? (
        <p className="whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300">
          {applicant.pitch}
        </p>
      ) : null}

      {c?.bio ? (
        <p className="text-sm text-zinc-500">{c.bio}</p>
      ) : null}

      {approved && applicant.match ? (
        <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-3 text-sm dark:border-zinc-800">
          <span className="text-zinc-500">
            {applicant.match.agreed_amount
              ? `Agreed ${usd(applicant.match.agreed_amount)}`
              : "Amount not set"}
          </span>
          <Link
            href={`/threads/${applicant.match.id}`}
            className="font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
          >
            Open thread →
          </Link>
        </div>
      ) : rejected ? null : (
        <div className="flex gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <form action={approveApplicationAction}>
            <input type="hidden" name="applicationId" value={applicant.id} />
            <Button type="submit" size="sm">
              Approve
            </Button>
          </form>
          <form action={rejectApplicationAction}>
            <input type="hidden" name="applicationId" value={applicant.id} />
            <Button type="submit" size="sm" variant="secondary">
              Decline
            </Button>
          </form>
        </div>
      )}
    </Card>
  );
}
