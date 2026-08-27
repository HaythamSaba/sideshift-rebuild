"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";

async function brandOwnsMatch(matchId: string) {
  const profile = await requireRole("brand");
  const supabase = await createClient();
  const { data } = await supabase
    .from("matches")
    .select("id, brand_id")
    .eq("id", matchId)
    .maybeSingle();
  if (!data || data.brand_id !== profile.id) return null;
  return { supabase };
}

// Brand sets/updates the agreed amount for a match.
export async function setAgreedAmountAction(formData: FormData) {
  const matchId = String(formData.get("matchId") ?? "");
  const rawAmount = String(formData.get("amount") ?? "").replace(/[$,\s]/g, "");
  const amount = Number(rawAmount);
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(amount)) {
    return;
  }

  const ctx = await brandOwnsMatch(matchId);
  if (!ctx) return;

  await ctx.supabase
    .from("matches")
    .update({ agreed_amount: amount })
    .eq("id", matchId);

  revalidatePath(`/threads/${matchId}`);
}

// Brand marks the match paid (single-match version; M5 adds the bulk pass).
export async function markPaidAction(formData: FormData) {
  const matchId = String(formData.get("matchId") ?? "");
  const ctx = await brandOwnsMatch(matchId);
  if (!ctx) return;

  await ctx.supabase
    .from("matches")
    .update({ payout_status: "paid", paid_at: new Date().toISOString() })
    .eq("id", matchId)
    .eq("payout_status", "unpaid");

  revalidatePath(`/threads/${matchId}`);
  revalidatePath("/payouts");
}
