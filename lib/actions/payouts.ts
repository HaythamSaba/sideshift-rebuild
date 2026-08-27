"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

// One-pass payout: mark every unpaid match with an agreed amount as paid.
export async function payAllUnpaidAction() {
  const profile = await requireRole("brand");
  const supabase = await createClient();

  await supabase
    .from("matches")
    .update({ payout_status: "paid", paid_at: new Date().toISOString() })
    .eq("brand_id", profile.id)
    .eq("payout_status", "unpaid")
    .gt("agreed_amount", 0);

  revalidatePath("/payouts");
}

const toCount = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
};

// Brand manually enters performance for one match.
export async function updatePerformanceAction(formData: FormData) {
  const profile = await requireRole("brand");
  const matchId = String(formData.get("matchId") ?? "");
  if (!matchId) return;

  const postUrlRaw = String(formData.get("post_url") ?? "").trim();
  const post_url = postUrlRaw
    ? /^https?:\/\//i.test(postUrlRaw)
      ? postUrlRaw
      : `https://${postUrlRaw}`
    : null;

  const supabase = await createClient();
  await supabase
    .from("matches")
    .update({
      post_url,
      views: toCount(formData.get("views")),
      engagements: toCount(formData.get("engagements")),
    })
    .eq("id", matchId)
    .eq("brand_id", profile.id);

  revalidatePath("/payouts");
}
