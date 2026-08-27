import { createClient } from "@/lib/supabase/server";
import type { Message } from "@/lib/types";

export type ThreadMessage = Message & {
  sender: { id: string; display_name: string } | null;
};

// All messages in a match's thread, oldest first. RLS restricts to participants.
export async function getMessagesForMatch(
  matchId: string,
): Promise<ThreadMessage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*, sender:profiles(id, display_name)")
    .eq("match_id", matchId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ThreadMessage[];
}
