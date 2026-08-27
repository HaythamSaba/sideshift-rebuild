"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signupAction, type AuthState } from "@/lib/actions/auth";
import { cn } from "@/lib/cn";
import { Field, Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/shared/submit-button";

const initial: AuthState = { error: null };

const roles = [
  { value: "brand", label: "I'm a brand", hint: "Post briefs, hire creators" },
  { value: "creator", label: "I'm a creator", hint: "Browse briefs, apply" },
] as const;

export default function SignupPage() {
  const [state, formAction] = useActionState(signupAction, initial);
  const [role, setRole] = useState<"brand" | "creator">(
    state.values?.role === "creator" ? "creator" : "brand",
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-zinc-500">Takes about a minute.</p>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="role" value={role} />
        <div className="grid grid-cols-2 gap-2">
          {roles.map((r) => (
            <button
              type="button"
              key={r.value}
              onClick={() => setRole(r.value)}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                role === r.value
                  ? "border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-900"
                  : "border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800",
              )}
            >
              <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {r.label}
              </span>
              <span className="block text-xs text-zinc-500">{r.hint}</span>
            </button>
          ))}
        </div>

        <Field label={role === "brand" ? "Brand / your name" : "Your name"} htmlFor="displayName">
          <Input
            id="displayName"
            name="displayName"
            required
            minLength={2}
            defaultValue={state.values?.displayName}
          />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email}
          />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
          />
        </Field>

        {state.error ? (
          <p className="text-sm text-red-600">{state.error}</p>
        ) : null}

        <SubmitButton pendingText="Creating account…" className="w-full">
          Create account
        </SubmitButton>
      </form>

      <p className="text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100">
          Log in
        </Link>
      </p>
    </div>
  );
}
