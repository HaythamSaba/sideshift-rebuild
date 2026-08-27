import Link from "next/link";
import { Wordmark } from "@/components/shared/wordmark";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center">
      <Wordmark className="text-lg text-zinc-900 dark:text-zinc-100" />
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        Not found
      </h1>
      <p className="text-sm text-zinc-500">
        That page doesn&apos;t exist, or you don&apos;t have access to it.
      </p>
      <Link
        href="/"
        className="inline-flex h-10 items-center justify-center rounded-full bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
      >
        Go home
      </Link>
    </div>
  );
}
