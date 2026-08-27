import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Role } from "@/lib/types";

// Returns the authenticated auth user or null.
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

// Returns the current user's profile row, or null if unauthenticated / missing.
export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (data as Profile) ?? null;
}

// Guards a page/layout: redirects to /login if unauthenticated, or to the
// user's own home if their role doesn't match. Returns the profile on success.
export async function requireRole(role: Role): Promise<Profile> {
  const profile = await getProfile();

  if (!profile) redirect("/login");
  if (profile.role !== role) {
    redirect(profile.role === "brand" ? "/dashboard" : "/browse");
  }

  return profile;
}

// Home path for a given role — single source of truth for post-login routing.
export function homePathForRole(role: Role): string {
  return role === "brand" ? "/dashboard" : "/browse";
}
