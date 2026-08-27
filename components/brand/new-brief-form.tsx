"use client";

import { useActionState } from "react";
import {
  createBriefAction,
  type BriefFormState,
} from "@/lib/actions/briefs";
import {
  INDUSTRIES,
  INDUSTRY_LABELS,
  PLATFORMS,
  PLATFORM_HINTS,
  PLATFORM_LABELS,
} from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/shared/submit-button";

const initial: BriefFormState = { error: null };

export function NewBriefForm() {
  const [state, formAction] = useActionState(createBriefAction, initial);
  const v = state.values ?? {};
  const err = state.fieldErrors ?? {};

  return (
    <Card className="p-5">
      <form action={formAction} className="space-y-4">
        <Field label="Campaign name" htmlFor="title" error={err.title}>
          <Input
            id="title"
            name="title"
            required
            maxLength={120}
            placeholder="Summer skincare launch — TikTok UGC"
            defaultValue={v.title}
          />
        </Field>

        <Field
          label="Website or App Store link"
          htmlFor="referenceLink"
          error={err.referenceLink}
        >
          <Input
            id="referenceLink"
            name="referenceLink"
            placeholder="website.com or App Store link"
            defaultValue={v.referenceLink}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Platform" htmlFor="platform" error={err.platform}>
            <Select id="platform" name="platform" defaultValue={v.platform ?? PLATFORMS[0]}>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {PLATFORM_LABELS[p]} — {PLATFORM_HINTS[p]}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Industry" htmlFor="industry" error={err.industry}>
            <Select id="industry" name="industry" defaultValue={v.industry ?? INDUSTRIES[0]}>
              {INDUSTRIES.map((i) => (
                <option key={i} value={i}>
                  {INDUSTRY_LABELS[i]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Total budget (USD)"
            htmlFor="budgetTotal"
            error={err.budgetTotal}
          >
            <Input
              id="budgetTotal"
              name="budgetTotal"
              type="text"
              inputMode="numeric"
              placeholder="5000"
              defaultValue={v.budgetTotal}
            />
          </Field>

          <Field
            label="Target rate per creator"
            htmlFor="budgetPerCreator"
            error={err.budgetPerCreator}
          >
            <Input
              id="budgetPerCreator"
              name="budgetPerCreator"
              type="text"
              inputMode="numeric"
              placeholder="Optional"
              defaultValue={v.budgetPerCreator}
            />
          </Field>
        </div>

        <Field label="The brief" htmlFor="description" error={err.description}>
          <Textarea
            id="description"
            name="description"
            maxLength={4000}
            placeholder="What should creators make? Deliverables, must-haves, tone, do's and don'ts, and anything they need to know about the product."
            defaultValue={v.description}
          />
        </Field>

        {state.error ? (
          <p className="text-sm text-red-600">{state.error}</p>
        ) : null}

        <SubmitButton pendingText="Launching…">Launch campaign</SubmitButton>
      </form>
    </Card>
  );
}
