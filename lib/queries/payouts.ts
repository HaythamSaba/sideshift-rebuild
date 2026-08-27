import { createClient } from "@/lib/supabase/server";
import type { Match } from "@/lib/types";

export type PayoutRow = Pick<
  Match,
  | "id"
  | "brief_id"
  | "agreed_amount"
  | "payout_status"
  | "paid_at"
  | "post_url"
  | "views"
  | "engagements"
  | "status"
> & {
  brief: { title: string } | null;
  creator: { display_name: string } | null;
};

export type PayoutSummary = {
  creators: number;
  committed: number;
  paid: number;
  unpaid: number;
  payableNow: number;
  totalViews: number;
};

// Every match (approved creator) across a brand's campaigns, newest first.
export async function getPayoutRows(brandId: string): Promise<PayoutRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("matches")
    .select(
      `id, brief_id, agreed_amount, payout_status, paid_at, post_url, views, engagements, status,
       brief:briefs(title), creator:profiles!matches_creator_id_fkey(display_name)`,
    )
    .eq("brand_id", brandId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  // Supabase types to-one embeds as arrays; they're objects at runtime.
  return (data ?? []) as unknown as PayoutRow[];
}

export function summarizePayouts(rows: PayoutRow[]): PayoutSummary {
  let committed = 0;
  let paid = 0;
  let unpaid = 0;
  let payableNow = 0;
  let totalViews = 0;

  for (const r of rows) {
    const amt = r.agreed_amount ?? 0;
    committed += amt;
    totalViews += r.views ?? 0;
    if (r.payout_status === "paid") paid += amt;
    else {
      unpaid += amt;
      if (amt > 0) payableNow += amt;
    }
  }

  return { creators: rows.length, committed, paid, unpaid, payableNow, totalViews };
}
