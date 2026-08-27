// Shared domain types and enums. Kept hand-written for now; can be swapped for
// `supabase gen types` output later without changing call sites.

export type Role = "brand" | "creator";

// Platform + industry taxonomies mirror the real SideShift site. DB stores the
// slug; the UI renders the label.
export const PLATFORMS = ["instagram", "tiktok", "youtube", "facebook"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  facebook: "Facebook",
};

export const PLATFORM_HINTS: Record<Platform, string> = {
  instagram: "Reels, Stories & Feed",
  tiktok: "Viral short-form",
  youtube: "Shorts & long-form",
  facebook: "Feed & Reels",
};

export const INDUSTRIES = [
  "fashion",
  "tech_saas",
  "cpg",
  "beauty",
  "food_bev",
  "health",
  "ecommerce",
  "travel",
  "gaming",
  "financial",
] as const;
export type Industry = (typeof INDUSTRIES)[number];

export const INDUSTRY_LABELS: Record<Industry, string> = {
  fashion: "Fashion & Clothing",
  tech_saas: "Tech & SaaS",
  cpg: "CPG",
  beauty: "Beauty & Skincare",
  food_bev: "Food & Beverage",
  health: "Health & Wellness",
  ecommerce: "E-Commerce",
  travel: "Travel & Hospitality",
  gaming: "Gaming",
  financial: "Financial Services",
};

export type BriefStatus = "open" | "closed" | "archived";
export type ApplicationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "withdrawn";
export type MatchStatus = "active" | "completed" | "cancelled";
export type PayoutStatus = "unpaid" | "paid";

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: "Applied",
  approved: "Approved",
  rejected: "Declined",
  withdrawn: "Withdrawn",
};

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
  post_url: string | null;
  views: number;
  engagements: number;
  created_at: string;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}
