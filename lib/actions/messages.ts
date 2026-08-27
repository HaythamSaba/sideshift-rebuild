"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";

export type MessageState = { error: string | null; sentAt?: number };

export async function sendMessageAction(
  _prev: MessageState,
  formData: FormData,
): Promise<MessageState> {
  const profile = await getProfile();
  if (!profile) return { error: "Not signed in" };

  const matchId = String(formData.get("matchId") ?? "");
  const body = String(formData.get("body") ?? "").trim();

  if (!matchId) return { error: "Missing thread" };
  if (body.length === 0) return { error: "Write a message first" };
  if (body.length > 4000) return { error: "Message is too long" };

  const supabase = await createClient();
  const { error } = await supabase.from("messages").insert({
    match_id: matchId,
    sender_id: profile.id,
    body,
  });

  if (error) return { error: error.message };

  revalidatePath(`/threads/${matchId}`);
  return { error: null, sentAt: Date.now() };
}
