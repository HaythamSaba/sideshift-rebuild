"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { applicationSchema } from "@/lib/validation";

export type ApplyFormState = {
  error: string | null;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function applyAction(
  _prev: ApplyFormState,
  formData: FormData,
): Promise<ApplyFormState> {
  const profile = await requireRole("creator");

  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = applicationSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Check the highlighted fields", fieldErrors, values: raw };
  }

  const { briefId, pitch, rate } = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase.from("applications").insert({
    brief_id: briefId,
    creator_id: profile.id,
    pitch,
    rate: rate ?? null,
  });

  if (error) {
    // 23505 = unique_violation (already applied to this campaign).
    if (error.code === "23505") {
      return { error: "You've already applied to this campaign.", values: raw };
    }
    return { error: error.message, values: raw };
  }

  revalidatePath("/applications");
  revalidatePath(`/browse/${briefId}`);
  redirect("/applications");
}

type BriefRef = { brand_id: string; budget_per_creator: number | null };
type AppForReview = {
  id: string;
  brief_id: string;
  creator_id: string;
  rate: number | null;
  brief: BriefRef | BriefRef[] | null;
};

async function loadApplicationForBrand(applicationId: string) {
  const profile = await requireRole("brand");
  const supabase = await createClient();

  const { data } = await supabase
    .from("applications")
    .select(
      "id, brief_id, creator_id, rate, brief:briefs(brand_id, budget_per_creator)",
    )
    .eq("id", applicationId)
    .maybeSingle();

  const app = data as AppForReview | null;
  const brief = Array.isArray(app?.brief) ? app?.brief[0] : app?.brief;
  if (!app || !brief || brief.brand_id !== profile.id) {
    return null;
  }
  return { profile, supabase, app, brief };
}

// Approve an application: create the match (idempotent) and mark the
// application approved. Other applications stay pending.
export async function approveApplicationAction(formData: FormData) {
  const applicationId = String(formData.get("applicationId") ?? "");
  const ctx = await loadApplicationForBrand(applicationId);
  if (!ctx) return;
  const { supabase, app, brief, profile } = ctx;

  const agreedAmount = app.rate ?? brief.budget_per_creator ?? null;

  const { error: matchError } = await supabase.from("matches").insert({
    application_id: app.id,
    brief_id: app.brief_id,
    brand_id: profile.id,
    creator_id: app.creator_id,
    agreed_amount: agreedAmount,
  });
  // 23505 = already approved; fall through and (re-)sync the status.
  if (matchError && matchError.code !== "23505") return;

  await supabase
    .from("applications")
    .update({ status: "approved" })
    .eq("id", app.id);

  revalidatePath(`/briefs/${app.brief_id}`);
}

// Decline an application. No match is created.
export async function rejectApplicationAction(formData: FormData) {
  const applicationId = String(formData.get("applicationId") ?? "");
  const ctx = await loadApplicationForBrand(applicationId);
  if (!ctx) return;
  const { supabase, app } = ctx;

  await supabase
    .from("applications")
    .update({ status: "rejected" })
    .eq("id", app.id);

  revalidatePath(`/briefs/${app.brief_id}`);
}
