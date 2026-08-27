"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, type AuthState } from "@/lib/actions/auth";
import { Field, Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/shared/submit-button";

const initial: AuthState = { error: null };

export default function LoginPage() {
  const [state, formAction] = useActionState(loginAction, initial);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Log in
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Welcome back to sideshift.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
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
            autoComplete="current-password"
            required
          />
        </Field>

        {state.error ? (
          <p className="text-sm text-red-600">{state.error}</p>
        ) : null}

        <SubmitButton pendingText="Logging in…" className="w-full">
          Log in
        </SubmitButton>
      </form>

      <p className="text-center text-sm text-zinc-500">
        No account?{" "}
        <Link href="/signup" className="font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100">
          Sign up
        </Link>
      </p>
    </div>
  );
}
