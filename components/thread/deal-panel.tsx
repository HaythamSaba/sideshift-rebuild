import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usd, shortDate } from "@/lib/format";
import { setAgreedAmountAction, markPaidAction } from "@/lib/actions/matches";
import type { MatchWithContext } from "@/lib/queries/matches";

export function DealPanel({
  match,
  isBrand,
}: {
  match: MatchWithContext;
  isBrand: boolean;
}) {
  const paid = match.payout_status === "paid";

  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Agreement
        </h2>
        {paid ? (
          <Badge tone="green">
            Paid{match.paid_at ? ` ${shortDate(match.paid_at)}` : ""}
          </Badge>
        ) : (
          <Badge tone="amber">Unpaid</Badge>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-zinc-500">Agreed amount</span>
        {isBrand && !paid ? (
          <form
            action={setAgreedAmountAction}
            className="flex items-center gap-2"
          >
            <input type="hidden" name="matchId" value={match.id} />
            <Input
              name="amount"
              type="text"
              inputMode="numeric"
              defaultValue={match.agreed_amount ?? ""}
              placeholder="0"
              className="h-8 w-28 text-right"
            />
            <Button type="submit" size="sm" variant="secondary">
              Save
            </Button>
          </form>
        ) : (
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {match.agreed_amount ? usd(match.agreed_amount) : "Not set"}
          </span>
        )}
      </div>

      {isBrand && !paid ? (
        <form action={markPaidAction} className="border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <input type="hidden" name="matchId" value={match.id} />
          <Button
            type="submit"
            size="sm"
            disabled={!match.agreed_amount}
            title={
              match.agreed_amount ? undefined : "Set an agreed amount first"
            }
          >
            Mark as paid
          </Button>
          {!match.agreed_amount ? (
            <span className="ml-2 text-xs text-zinc-500">
              Set an amount first
            </span>
          ) : null}
        </form>
      ) : null}

      {!isBrand ? (
        <p className="text-xs text-zinc-500">
          The brand sets the amount and handles payout. You&apos;ll see it here
          once it&apos;s paid.
        </p>
      ) : null}
    </Card>
  );
}
