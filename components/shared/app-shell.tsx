import Link from "next/link";
import type { Profile } from "@/lib/types";
import { LogoutButton } from "@/components/shared/logout-button";
import { NavLink } from "@/components/shared/nav-link";
import { Wordmark } from "@/components/shared/wordmark";

type NavItem = { href: string; label: string };

const NAV: Record<Profile["role"], NavItem[]> = {
  brand: [
    { href: "/dashboard", label: "Campaigns" },
    { href: "/payouts", label: "Payouts" },
  ],
  creator: [
    { href: "/browse", label: "Browse campaigns" },
    { href: "/applications", label: "My applications" },
  ],
};

export function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-4">
          <Link href="/" className="text-base text-zinc-900 dark:text-zinc-100">
            <Wordmark />
          </Link>
          <nav className="flex items-center gap-1">
            {NAV[profile.role].map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-zinc-500 sm:inline">
              {profile.display_name}
              <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:bg-zinc-800">
                {profile.role}
              </span>
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
