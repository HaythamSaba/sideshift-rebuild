"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  sendMessageAction,
  type MessageState,
} from "@/lib/actions/messages";
import { Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/shared/submit-button";

const initial: MessageState = { error: null };

export function MessageComposer({ matchId }: { matchId: string }) {
  const [state, formAction] = useActionState(sendMessageAction, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.sentAt) formRef.current?.reset();
  }, [state.sentAt]);

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="matchId" value={matchId} />
      <Textarea
        name="body"
        required
        maxLength={4000}
        rows={3}
        placeholder="Write a message…"
        className="min-h-20"
      />
      {state.error ? (
        <p className="text-sm text-red-600">{state.error}</p>
      ) : null}
      <div className="flex justify-end">
        <SubmitButton pendingText="Sending…">Send</SubmitButton>
      </div>
    </form>
  );
}
