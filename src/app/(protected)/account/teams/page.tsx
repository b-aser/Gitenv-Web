import TeamsList from "@/components/account/TeamsList";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function TeamsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/account"
        className="inline-flex items-center gap-2 text-sm text-accent-foreground/50 hover:text-accent-foreground"
      >
        <ArrowLeft className="size-4 aria-hidden" />
        Account
      </Link>
      <div className="flex align-middle justify-between">
        <h1 className="mb-4 flex items-center gap-4 text-2xl font-bold tracking-tight">
          Teams
        </h1>
        <div className="flex gap-4">
          <Link href="/new/team">
            <Button variant="outline" className="uppercase tracking-wider">
              New Team
            </Button>
          </Link>
          <Link href="/account/teams/invitations/request">
            <Button variant="outline" className="uppercase tracking-wider">
              Join Team
            </Button>
          </Link>
        </div>
      </div>
      <TeamsList />
    </div>
  );
}
