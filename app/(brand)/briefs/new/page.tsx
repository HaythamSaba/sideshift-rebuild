import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { NewBriefForm } from "@/components/brand/new-brief-form";

export const metadata = { title: "Launch a campaign" };

export default async function NewBriefPage() {
  await requireRole("brand");

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-sm text-zinc-500 underline underline-offset-2"
        >
          ← Campaigns
        </Link>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">
          Launch a campaign
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Tell creators what you need. Vetted creators apply, you approve in a
          few clicks, and contracts and payouts are handled.
        </p>
      </div>
      <NewBriefForm />
    </div>
  );
}
