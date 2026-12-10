"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronsUpDown,
  KeyRound,
  Menu,
  Plus,
  ScrollText,
  Server,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const links = [
  { href: "/keypairs", label: "keypairs", icon: KeyRound },
  { href: "/team", label: "team", icon: Users },
  { href: "/infra", label: "infra", icon: Server },
  { href: "/logs", label: "Audit Log", icon: ScrollText },
  { href: "/setting", label: "Settings", icon: Settings },
];

const frame = "rounded-none border border-border bg-popover shadow-md";
const mono = "font-mono uppercase tracking-wider";

function getInitials(name?: string | null) {
  if (!name?.trim()) return "?";
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function NavBar() {
  const router = useRouter();
  const { data: session } = useSession();
  const { data: organizations } = authClient.useListOrganizations();

  const teams = organizations ?? [];
  const activeTeamId = session?.session?.activeOrganizationId ?? teams[0]?.id;
  const active = teams.find((t) => t.id === activeTeamId) ?? teams[0] ?? null;

  const handleSelectTeam = async (organizationId: string) => {
    await authClient.organization.setActive({ organizationId });
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 md:grid-cols-[1fr_minmax(0,368px)_1fr] md:gap-4 md:px-6">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/dashboard"
            aria-label="Home"
            className="flex flex-row items-center gap-2 p-1"
          >
            <Image
              src="/vercel.svg"
              alt="Gitenv logo placeholder"
              width={24}
              height={21}
              className="h-5 w-auto invert dark:invert-0"
              priority
            />
            <span className="text-base font-semibold tracking-tight">
              Gitenv
            </span>
          </Link>

          </div>

        {/* centered team switcher */}
        <div className="flex min-w-2 justify-between items-center gap-5">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open menu"
                  className="size-8 rounded-none"
                />
              }
            >
              <Menu className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className={cn(frame, "min-w-44 p-1 text-popover-foreground")}
            >
              {links.map(({ href, label, icon: Icon }) => (
                <DropdownMenuItem
                  key={href}
                  render={<Link href={href} />}
                  className={cn(mono, "rounded-none text-xs")}
                >
                  <Icon className="size-3.5" aria-hidden />
                  {label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                render={<Link href="/account" />}
                className={cn(mono, "rounded-none text-xs")}
              >
                <UserRound className="size-3.5" aria-hidden />
                Account
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        
          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                "flex h-9 w-full max-w-[368px] min-w-0 items-center gap-3 rounded-none border border-border bg-card px-2.5 text-left text-foreground outline-none transition-colors",
                "hover:border-foreground/30 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 data-popup-open:border-ring",
              )}
            >
              <TeamMark initials={getInitials(active?.name)} />
              <span className={cn(mono, "flex-1 truncate text-sm")}>
                {active ? active.name : "No team"}
              </span>
              <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="start"
              sideOffset={8}
              className={cn(
                frame,
                "w-[430px] max-w-[92vw] p-0 text-popover-foreground",
              )}
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className={cn(mono, "text-xs text-muted-foreground")}>
                  Teams
                </span>
                <Link
                  href="/new/team"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "font-mono text-xs font-semibold",
                  )}
                >
                  <Plus className="size-3.5" /> New Team
                </Link>
              </div>

              <div className="p-1">
                {teams.length === 0 ? (
                  <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                    No teams yet.
                  </div>
                ) : (
                  teams.map((t) => {
                    const plan =
                      typeof t.metadata?.plan === "string"
                        ? t.metadata.plan
                        : null;

                    return (
                      <DropdownMenuItem
                        key={t.id}
                        onClick={() => void handleSelectTeam(t.id)}
                        className="gap-3 rounded-none px-3 py-2.5"
                      >
                        <TeamMark initials={getInitials(t.name)} />
                        <span className={cn(mono, "flex-1 truncate text-sm")}>
                          {t.name}
                        </span>
                        {plan && (
                          <Badge
                            variant="outline"
                            className="rounded-none px-2 font-mono text-xs font-semibold uppercase tracking-wider"
                          >
                            {plan}
                          </Badge>
                        )}
                        <Check
                          className={cn(
                            "size-4 text-primary",
                            t.id !== active?.id && "invisible",
                          )}
                        />
                      </DropdownMenuItem>
                    );
                  })
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Badge variant="outline">Free</Badge>
        </div>

        {/* user */}
        <Link href="/account" aria-label="Account" className="justify-self-end">
          <Avatar className="size-8">
            <AvatarImage src={session?.user?.image ?? undefined} />
            <AvatarFallback className="text-xs font-medium">
              {getInitials(session?.user?.name)}
            </AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  );
}

function TeamMark({ initials }: { initials: string }) {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-none border border-border bg-muted text-xs font-medium text-muted-foreground">
      {initials}
    </span>
  );
}
