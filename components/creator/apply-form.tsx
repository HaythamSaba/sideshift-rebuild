"use client";

import { useActionState } from "react";
import { applyAction, type ApplyFormState } from "@/lib/actions/applications";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/shared/submit-button";

const initial: ApplyFormState = { error: null };

export function ApplyForm({ briefId }: { briefId: string }) {
  const [state, formAction] = useActionState(applyAction, initial);
  const v = state.values ?? {};
  const err = state.fieldErrors ?? {};

  return (
    <Card className="p-5">
      <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        Apply to this campaign
      </h2>
      <p className="mt-1 text-sm text-zinc-500">
        Vetted creators pitch in a couple of sentences. The brand reviews and
        approves.
      </p>
      <form action={formAction} className="mt-4 space-y-4">
        <input type="hidden" name="briefId" value={briefId} />
        <Field label="Your pitch" htmlFor="pitch" error={err.pitch}>
          <Textarea
            id="pitch"
            name="pitch"
            required
            maxLength={2000}
            placeholder="What you'd make, why you're a fit, and links to similar work."
            defaultValue={v.pitch}
          />
        </Field>
        <Field
          label="Your rate (optional)"
          htmlFor="rate"
          error={err.rate}
        >
          <Input
            id="rate"
            name="rate"
            type="text"
            inputMode="numeric"
            placeholder="e.g. 400"
            defaultValue={v.rate}
          />
        </Field>

        {state.error ? (
          <p className="text-sm text-red-600">{state.error}</p>
        ) : null}

        <SubmitButton pendingText="Sending…">Apply</SubmitButton>
      </form>
    </Card>
  );
}
