"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import {
  INDUSTRIES,
  INDUSTRY_LABELS,
  PLATFORMS,
  PLATFORM_LABELS,
} from "@/lib/types";

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-sm transition-colors",
        active
          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
          : "border-zinc-300 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
      )}
    >
      {children}
    </button>
  );
}

export function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const platform = params.get("platform");
  const industry = params.get("industry");

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value === null || next.get(key) === value) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  const hasFilters = Boolean(platform || industry);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {PLATFORMS.map((p) => (
          <Chip
            key={p}
            active={platform === p}
            onClick={() => setParam("platform", p)}
          >
            {PLATFORM_LABELS[p]}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {INDUSTRIES.map((i) => (
          <Chip
            key={i}
            active={industry === i}
            onClick={() => setParam("industry", i)}
          >
            {INDUSTRY_LABELS[i]}
          </Chip>
        ))}
      </div>
      {hasFilters ? (
        <button
          type="button"
          onClick={() => router.push(pathname)}
          className="text-sm text-zinc-500 underline underline-offset-2"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
}
