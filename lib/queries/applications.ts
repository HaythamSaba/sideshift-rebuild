import { createClient } from "@/lib/supabase/server";
import type { Application, Brief } from "@/lib/types";

export type ApplicationWithBrief = Application & {
  brief:
    | (Pick<
        Brief,
        "id" | "title" | "platform" | "industry" | "budget_total" | "status"
      > & { brand: { display_name: string } | null })
    | null;
};

// A creator's own applications, newest first, with the campaign they applied to.
export async function getApplicationsByCreator(
  creatorId: string,
): Promise<ApplicationWithBrief[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .select(
      "*, brief:briefs(id, title, platform, industry, budget_total, status, brand:profiles(display_name))",
    )
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as ApplicationWithBrief[];
}

// The creator's existing application to a given campaign, if any.
export async function getCreatorApplicationForBrief(
  creatorId: string,
  briefId: string,
): Promise<Application | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("applications")
    .select("*")
    .eq("creator_id", creatorId)
    .eq("brief_id", briefId)
    .maybeSingle();

  return (data as Application) ?? null;
}
