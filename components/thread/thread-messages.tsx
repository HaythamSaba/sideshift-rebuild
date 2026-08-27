import { cn } from "@/lib/cn";
import type { ThreadMessage } from "@/lib/queries/messages";

function time(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function ThreadMessages({
  messages,
  currentUserId,
}: {
  messages: ThreadMessage[];
  currentUserId: string;
}) {
  if (messages.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-zinc-500">
        No messages yet. Say hello and share next steps.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {messages.map((m) => {
        const mine = m.sender_id === currentUserId;
        return (
          <li
            key={m.id}
            className={cn("flex flex-col", mine ? "items-end" : "items-start")}
          >
            <div
              className={cn(
                "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm",
                mine
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100",
              )}
            >
              <p className="whitespace-pre-wrap">{m.body}</p>
            </div>
            <p className="mt-1 px-1 text-xs text-zinc-400">
              {mine ? "You" : (m.sender?.display_name ?? "Them")} ·{" "}
              {time(m.created_at)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
