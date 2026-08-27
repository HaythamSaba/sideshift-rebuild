import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Brief, Match, Profile } from "@/lib/types";

export type MatchWithContext = Match & {
  brief: Pick<
    Brief,
    "id" | "title" | "platform" | "industry" | "budget_total" | "description"
  > | null;
  brand: Pick<Profile, "id" | "display_name" | "company_name"> | null;
  creator: Pick<Profile, "id" | "display_name" | "primary_platform"> | null;
};

// A single match with everyone/everything the thread page needs. RLS limits it
// to the two participants. Cached per-request (page + generateMetadata).
export const getMatchById = cache(
  async (id: string): Promise<MatchWithContext | null> => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("matches")
      .select(
        `*,
         brief:briefs(id, title, platform, industry, budget_total, description),
         brand:profiles!matches_brand_id_fkey(id, display_name, company_name),
         creator:profiles!matches_creator_id_fkey(id, display_name, primary_platform)`,
      )
      .eq("id", id)
      .maybeSingle();

    return (data as MatchWithContext) ?? null;
  },
);
