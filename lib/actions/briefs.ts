"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { briefSchema } from "@/lib/validation";

export type BriefFormState = {
  error: string | null;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function createBriefAction(
  _prev: BriefFormState,
  formData: FormData,
): Promise<BriefFormState> {
  const profile = await requireRole("brand");

  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = briefSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Check the highlighted fields", fieldErrors, values: raw };
  }

  const { title, description, platform, industry, budgetTotal, budgetPerCreator, referenceLink } =
    parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("briefs")
    .insert({
      brand_id: profile.id,
      title,
      description: description ?? null,
      platform,
      industry,
      budget_total: budgetTotal,
      budget_per_creator: budgetPerCreator ?? null,
      reference_link: referenceLink ?? null,
      status: "open",
    })
    .select("id")
    .single();

  if (error) return { error: error.message, values: raw };

  revalidatePath("/dashboard");
  redirect(`/briefs/${data.id}`);
}

// Brand closes or reopens a campaign. Closing stops new applications and drops
// it from the creator browse list; existing threads are untouched.
export async function setBriefStatusAction(formData: FormData) {
  const profile = await requireRole("brand");
  const briefId = String(formData.get("briefId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!briefId || (status !== "open" && status !== "closed")) return;

  const supabase = await createClient();
  await supabase
    .from("briefs")
    .update({ status })
    .eq("id", briefId)
    .eq("brand_id", profile.id);

  revalidatePath(`/briefs/${briefId}`);
  revalidatePath("/dashboard");
}
