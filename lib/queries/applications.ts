import { createClient } from "@/lib/supabase/server";
import type { Application, Brief, Match, Platform } from "@/lib/types";

export type Applicant = Application & {
  creator: {
    id: string;
    display_name: string;
    primary_platform: Platform | null;
    bio: string | null;
  } | null;
  match: Pick<Match, "id" | "status" | "agreed_amount"> | null;
};

// Every application to a brand's campaign, with the creator and (if approved)
// the match. Newest first.
export async function getApplicantsForBrief(
  briefId: string,
): Promise<Applicant[]> {
  const supabase = await createClient();

  const [{ data: apps, error }, { data: matches }] = await Promise.all([
    supabase
      .from("applications")
      .select(
        "*, creator:profiles(id, display_name, primary_platform, bio)",
      )
      .eq("brief_id", briefId)
      .order("created_at", { ascending: false }),
    supabase
      .from("matches")
      .select("id, status, agreed_amount, application_id")
      .eq("brief_id", briefId),
  ]);

  if (error) throw error;

  const byApp = new Map(
    (matches ?? []).map((m) => [m.application_id as string, m]),
  );

  return (apps ?? []).map((a) => ({
    ...(a as Application & { creator: Applicant["creator"] }),
    match: byApp.get(a.id)
      ? {
          id: byApp.get(a.id)!.id as string,
          status: byApp.get(a.id)!.status as Match["status"],
          agreed_amount: byApp.get(a.id)!.agreed_amount as number | null,
        }
      : null,
  }));
}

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
