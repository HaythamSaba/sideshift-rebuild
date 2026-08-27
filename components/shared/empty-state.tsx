import Link from "next/link";

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 bg-blue-50/40 px-6 py-14 text-center dark:border-zinc-700 dark:bg-blue-950/10">
      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {title}
      </p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">{body}</p>
      {action ? (
        <Link
          href={action.href}
          className="mt-5 inline-flex h-9 items-center justify-center rounded-full bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
