import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Brief } from "@/lib/types";

// All campaigns owned by a brand, newest first.
export async function getBriefsByBrand(brandId: string): Promise<Brief[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("briefs")
    .select("*")
    .eq("brand_id", brandId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Brief[];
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
};

// Dashboard tiles: campaign counts + committed budget across open campaigns.
export function summarizeBriefs(briefs: Brief[]): BriefStats {
  return {
    total: briefs.length,
    open: briefs.filter((b) => b.status === "open").length,
    budget: briefs
      .filter((b) => b.status === "open")
      .reduce((sum, b) => sum + b.budget_total, 0),
  };
}
