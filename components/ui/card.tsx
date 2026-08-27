import Link from "next/link";
import { cn } from "@/lib/cn";

const surface =
  "rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(surface, className)} {...props} />;
}

export function LinkCard({
  href,
  className,
  ...props
}: React.ComponentProps<typeof Link>) {
  return (
    <Link
      href={href}
      className={cn(
        surface,
        "block transition-colors hover:border-zinc-300 hover:bg-zinc-50/60 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/60",
        className,
      )}
      {...props}
    />
  );
}
