import { payAllUnpaidAction } from "@/lib/actions/payouts";
import { Button } from "@/components/ui/button";
import { usd } from "@/lib/format";

export function PayAllButton({ payableNow }: { payableNow: number }) {
  return (
    <form action={payAllUnpaidAction}>
      <Button type="submit" disabled={payableNow <= 0}>
        {payableNow > 0
          ? `Pay all unpaid · ${usd(payableNow)}`
          : "Nothing to pay"}
      </Button>
    </form>
  );
}
