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
