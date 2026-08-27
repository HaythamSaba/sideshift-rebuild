import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usd, shortDate } from "@/lib/format";
import { updatePerformanceAction } from "@/lib/actions/payouts";
import type { PayoutRow as Row } from "@/lib/queries/payouts";

function costPerView(amount: number | null, views: number) {
  if (!amount || views <= 0) return "—";
  const cpv = amount / views;
  return `$${cpv < 0.01 ? cpv.toFixed(4) : cpv.toFixed(2)}`;
}

export function PayoutRow({ row }: { row: Row }) {
  const paid = row.payout_status === "paid";

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-medium text-zinc-900 dark:text-zinc-100">
            {row.creator?.display_name ?? "Creator"}
          </p>
          <p className="text-sm text-zinc-500">{row.brief?.title ?? "Campaign"}</p>
        </div>
        <div className="text-right">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">
            {row.agreed_amount ? usd(row.agreed_amount) : "Amount not set"}
          </p>
          <p className="text-xs text-zinc-500">
            {costPerView(row.agreed_amount, row.views)} / view
          </p>
        </div>
        {paid ? (
          <Badge tone="green">
            Paid{row.paid_at ? ` ${shortDate(row.paid_at)}` : ""}
          </Badge>
        ) : (
          <Badge tone="amber">Unpaid</Badge>
        )}
      </div>

      <form
        action={updatePerformanceAction}
        className="mt-3 grid gap-2 border-t border-zinc-100 pt-3 sm:grid-cols-[1fr_7rem_7rem_auto] sm:items-end dark:border-zinc-800"
      >
        <input type="hidden" name="matchId" value={row.id} />
        <label className="text-xs text-zinc-500">
          Post URL
          <Input
            name="post_url"
            type="text"
            defaultValue={row.post_url ?? ""}
            placeholder="link to the post"
            className="mt-1 h-8"
          />
        </label>
        <label className="text-xs text-zinc-500">
          Views
          <Input
            name="views"
            type="text"
            inputMode="numeric"
            defaultValue={row.views || ""}
            placeholder="0"
            className="mt-1 h-8"
          />
        </label>
        <label className="text-xs text-zinc-500">
          Engagements
          <Input
            name="engagements"
            type="text"
            inputMode="numeric"
            defaultValue={row.engagements || ""}
            placeholder="0"
            className="mt-1 h-8"
          />
        </label>
        <Button type="submit" size="sm" variant="secondary">
          Save
        </Button>
      </form>
    </Card>
  );
}
