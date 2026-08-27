import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Brief } from "@/lib/types";

export type BriefWithCounts = Brief & {
  applicantCount: number;
  approvedCount: number;
};

// All campaigns owned by a brand, newest first, each with applicant tallies.
export async function getBriefsByBrand(
  brandId: string,
): Promise<BriefWithCounts[]> {
  const supabase = await createClient();

  const { data: briefs, error } = await supabase
    .from("briefs")
    .select("*")
    .eq("brand_id", brandId)
    .order("created_at", { ascending: false });
  if (error) throw error;

  const ids = (briefs ?? []).map((b) => b.id);
  const counts = new Map<string, { total: number; approved: number }>();

  if (ids.length > 0) {
    const { data: apps } = await supabase
      .from("applications")
      .select("brief_id, status")
      .in("brief_id", ids);

    for (const a of apps ?? []) {
      const c = counts.get(a.brief_id) ?? { total: 0, approved: 0 };
      c.total += 1;
      if (a.status === "approved") c.approved += 1;
      counts.set(a.brief_id, c);
    }
  }

  return (briefs ?? []).map((b) => ({
    ...(b as Brief),
    applicantCount: counts.get(b.id)?.total ?? 0,
    approvedCount: counts.get(b.id)?.approved ?? 0,
  }));
}

// A single campaign. RLS keeps a brand from reading another brand's draft.
// Cached per-request so page + generateMetadata share one query.
export const getBriefById = cache(
  async (id: string): Promise<Brief | null> => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("briefs")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    return (data as Brief) ?? null;
  },
);

export type BriefStats = {
  total: number;
  open: number;
  budget: number;
  applicants: number;
};

// Dashboard tiles: campaign counts, committed budget, and total applicants
// across open campaigns.
export function summarizeBriefs(briefs: BriefWithCounts[]): BriefStats {
  const open = briefs.filter((b) => b.status === "open");
  return {
    total: briefs.length,
    open: open.length,
    budget: open.reduce((sum, b) => sum + b.budget_total, 0),
    applicants: open.reduce((sum, b) => sum + b.applicantCount, 0),
  };
}
