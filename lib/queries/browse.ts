import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Brief, Industry, Platform } from "@/lib/types";

export type BriefWithBrand = Brief & {
  brand: { display_name: string; company_name: string | null } | null;
};

export type BrowseFilters = {
  platform?: Platform;
  industry?: Industry;
};

// Open campaigns a creator can browse, newest first, optionally filtered.
export async function getOpenBriefs(
  filters: BrowseFilters = {},
): Promise<BriefWithBrand[]> {
  const supabase = await createClient();
  let query = supabase
    .from("briefs")
    .select("*, brand:profiles(display_name, company_name)")
    .eq("status", "open")
    .order("created_at", { ascending: false });

  if (filters.platform) query = query.eq("platform", filters.platform);
  if (filters.industry) query = query.eq("industry", filters.industry);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as BriefWithBrand[];
}

// A single open campaign for the creator-facing detail page. Cached per-request.
export const getOpenBriefById = cache(
  async (id: string): Promise<BriefWithBrand | null> => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("briefs")
      .select("*, brand:profiles(display_name, company_name)")
      .eq("id", id)
      .maybeSingle();

    return (data as BriefWithBrand) ?? null;
  },
);
