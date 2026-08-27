// Shared domain types and enums. Kept hand-written for now; can be swapped for
// `supabase gen types` output later without changing call sites.

export type Role = "brand" | "creator";

export const PLATFORMS = [
  "instagram",
  "tiktok",
  "youtube",
  "x",
  "twitch",
] as const;
export type Platform = (typeof PLATFORMS)[number];

export const INDUSTRIES = [
  "beauty",
  "fashion",
  "fitness",
  "gaming",
  "food",
  "tech",
  "finance",
  "travel",
  "lifestyle",
  "other",
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export type BriefStatus = "open" | "closed" | "archived";
export type ApplicationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "withdrawn";
export type MatchStatus = "active" | "completed" | "cancelled";
export type PayoutStatus = "unpaid" | "paid";

export interface Profile {
  id: string;
  role: Role;
  display_name: string;
  company_name: string | null;
  bio: string | null;
  primary_platform: Platform | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Brief {
  id: string;
  brand_id: string;
  title: string;
  description: string | null;
  platform: Platform;
  industry: Industry;
  budget_total: number;
  budget_per_creator: number | null;
  reference_link: string | null;
  status: BriefStatus;
  created_at: string;
}

export interface Application {
  id: string;
  brief_id: string;
  creator_id: string;
  pitch: string | null;
  rate: number | null;
  status: ApplicationStatus;
  created_at: string;
}

export interface Match {
  id: string;
  application_id: string;
  brief_id: string;
  brand_id: string;
  creator_id: string;
  status: MatchStatus;
  agreed_amount: number | null;
  payout_status: PayoutStatus;
  paid_at: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}
