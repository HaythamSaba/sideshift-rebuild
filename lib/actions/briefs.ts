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
