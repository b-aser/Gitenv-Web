import TimezoneSwitcher from "@/components/account/TimezoneSwitcher";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function TimezonePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/account"
        className="inline-flex items-center gap-2 text-sm text-accent-foreground/50 hover:text-accent-foreground"
      >
        <ArrowLeft className="size-4 aria-hidden" />
        Account
      </Link>

      <h1 className="mb-6 flex items-center gap-4 text-2xl font-bold tracking-tight">
        Timezone
      </h1>

      <TimezoneSwitcher />
    </div>
  );
}
