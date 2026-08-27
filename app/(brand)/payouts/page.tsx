import { requireRole } from "@/lib/auth";
import { getPayoutRows, summarizePayouts } from "@/lib/queries/payouts";
import { usd } from "@/lib/format";
import { StatTile } from "@/components/brand/stat-tile";
import { PayoutRow } from "@/components/brand/payout-row";
import { PayAllButton } from "@/components/brand/pay-all-button";
import { EmptyState } from "@/components/shared/empty-state";

function compactNumber(n: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact" }).format(n);
}

export const metadata = { title: "Payouts" };

export default async function PayoutsPage() {
  const profile = await requireRole("brand");
  const rows = await getPayoutRows(profile.id);
  const s = summarizePayouts(rows);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Payouts</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Pay every approved creator in one pass. Enter performance as posts go
            live.
          </p>
        </div>
        <PayAllButton payableNow={s.payableNow} />
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <StatTile label="Creators" value={s.creators} hint="Approved" />
        <StatTile label="Committed" value={usd(s.committed)} />
        <StatTile label="Paid" value={usd(s.paid)} />
        <StatTile
          label="Total views"
          value={compactNumber(s.totalViews)}
          hint={s.unpaid > 0 ? `${usd(s.unpaid)} unpaid` : "All settled"}
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No approved creators yet"
          body="Approve applicants on a campaign and they'll show up here for payout and performance tracking."
        />
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <PayoutRow key={row.id} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}
