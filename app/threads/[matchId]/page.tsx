import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { getMatchById } from "@/lib/queries/matches";
import { getMessagesForMatch } from "@/lib/queries/messages";
import { usd } from "@/lib/format";
import { INDUSTRY_LABELS, PLATFORM_LABELS } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { DealPanel } from "@/components/thread/deal-panel";
import { ThreadMessages } from "@/components/thread/thread-messages";
import { MessageComposer } from "@/components/thread/message-composer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const { matchId } = await params;
  const match = await getMatchById(matchId);
  return { title: match?.brief?.title ?? "Thread" };
}

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  const { matchId } = await params;
  const match = await getMatchById(matchId);
  if (!match) notFound();

  const isBrand = profile.id === match.brand_id;
  const messages = await getMessagesForMatch(matchId);

  const backHref = isBrand
    ? `/briefs/${match.brief_id}`
    : "/applications";
  const otherName = isBrand
    ? (match.creator?.display_name ?? "the creator")
    : (match.brand?.company_name ||
      match.brand?.display_name ||
      "the brand");

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <Link
          href={backHref}
          className="text-sm text-zinc-500 underline underline-offset-2"
        >
          ← Back
        </Link>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">
          {match.brief?.title ?? "Campaign"}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          With {otherName}
          {match.brief ? (
            <>
              {" · "}
              {PLATFORM_LABELS[match.brief.platform]}
              {" · "}
              {INDUSTRY_LABELS[match.brief.industry]}
              {" · "}
              {usd(match.brief.budget_total)} budget
            </>
          ) : null}
        </p>
      </div>

      {match.brief?.description ? (
        <Card className="bg-blue-50/40 p-4 text-sm text-zinc-600 dark:bg-blue-950/10 dark:text-zinc-300">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-zinc-500">
            The brief
          </p>
          <p className="whitespace-pre-wrap">{match.brief.description}</p>
        </Card>
      ) : null}

      <DealPanel match={match} isBrand={isBrand} />

      <Card className="space-y-4 p-4">
        <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Messages
        </h2>
        <ThreadMessages messages={messages} currentUserId={profile.id} />
        <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <MessageComposer matchId={matchId} />
        </div>
      </Card>
    </div>
  );
}
