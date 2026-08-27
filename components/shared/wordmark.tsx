import { cn } from "@/lib/cn";

// SideShift wordmark: paper-plane glyph + camelCase name, matching the real site.
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-semibold tracking-tight", className)}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-[1.1em] w-[1.1em] -translate-y-px"
      >
        <path
          d="M21.5 3.5 2.8 10.4c-.9.33-.86 1.62.06 1.9l6.14 1.86 1.86 6.14c.28.92 1.57.96 1.9.06L21.5 3.5Z"
          fill="currentColor"
        />
      </svg>
      SideShift
    </span>
  );
}
