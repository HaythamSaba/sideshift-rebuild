"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { homePathForRole } from "@/lib/auth";
import { loginSchema, signupSchema } from "@/lib/validation";

export type AuthState = {
  error: string | null;
  values?: { email?: string; displayName?: string; role?: string };
};

export async function signupAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    displayName: formData.get("displayName"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { email, password, role, displayName } = parsed.data;
  const echo = { values: { email, displayName, role } };
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.message, ...echo };
  if (!data.user) return { error: "Signup failed — please try again", ...echo };
  if (!data.session) {
    // "Confirm email" is enabled on the Supabase project — no session yet, so we
    // can't create the profile row. This build assumes confirmation is disabled.
    return {
      error:
        "Email confirmation is enabled on this project — disable it in Supabase Auth settings.",
      ...echo,
    };
  }

  // Email confirmation is disabled, so we have a session immediately and can
  // create the profile row under the user's own RLS context.
  const { error: profileError } = await supabase.from("profiles").insert({
    id: data.user.id,
    role,
    display_name: displayName,
  });

  if (profileError) return { error: profileError.message, ...echo };

  redirect(homePathForRole(role));
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message, values: { email: parsed.data.email } };

  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", (await supabase.auth.getUser()).data.user!.id)
    .single();

  redirect(homePathForRole(data?.role === "creator" ? "creator" : "brand"));
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
