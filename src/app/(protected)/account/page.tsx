"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { authClient, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  CircleCheck,
  CircleX,
  Clock,
  Contrast,
  Cylinder,
  LayoutList,
  LucideIcon,
  Mail,
  MailCheck,
  MailQuestionMark,
  Rows3,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
const tiles: { href: string; title: string; icon: LucideIcon }[] = [
  { href: "/account/teams", title: "Teams", icon: LayoutList },
  { href: "/account/tokens", title: "Tokens", icon: Cylinder },
  { href: "/account/devices", title: "Devices", icon: Rows3 },
  { href: "/account/timezone", title: "Timezone", icon: Clock },
  { href: "/account/digest", title: "Digest", icon: Mail },
  { href: "/account/theme", title: "Theme", icon: Contrast },
  { href: "/account/danger-zone", title: "Danger zone", icon: TriangleAlert },
];

export default function AccountPage() {
  const user = useSession();
  const teams = authClient.useListOrganizations();
  const organizations = teams.data ?? [];

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 flex items-center gap-4 text-2xl font-bold tracking-tight">
        <UserRound className="size-6" aria-hidden />
        Account
      </h1>
      <div className="grid gap-5 md:grid-cols-[236px_1fr] md:items-start">
        <Link href="/account/you" className="group block outline-none">
          <Card
            className={cn(
              "py-0 gap-0 shadow-none aspect-square group-hover:ring-3 group-focus-visible:ring-accent-foreground",
            )}
          >
            <div className="p-3">
              <p className="text-sm font-semibold uppercase tracking-wide text-accent-foreground">
                You
              </p>
            </div>
            <div className="flex flex-1 items-center justify-center pb-8">
              <div className="relative">
                <Avatar className="size-38 bg-accent">
                  <AvatarImage src={user.data?.user.image ?? undefined} />
                  <AvatarFallback className="ext-7xl font-light text-[#222]">
                    {getInitials(user.data?.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute top-3/4 right-0 ">
                  {user.data?.user.emailVerified ? (
                    // <HoverCard>
                    //   <HoverCardTrigger
                    //     delay={10}
                    //     closeDelay={100}
                    //     render={<MailCheck />}
                    //   />
                    //   <HoverCardContent
                    //     side="left"
                    //     className="flex gap-0.5 items-center w-46"
                    //   >
                    //     <CircleCheck className="size-3" />
                    //     <div className="">Your email is verified</div>
                    //   </HoverCardContent>
                    // </HoverCard>

                    <Tooltip>
                      <TooltipTrigger>
                        <MailCheck />
                      </TooltipTrigger>
                      <TooltipContent>
                        <CircleCheck className="size-3" />
                        // <div className="">Your email is verified</div>
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    // <HoverCard>
                    //   <HoverCardTrigger
                    //     delay={10}
                    //     closeDelay={100}
                    //     render={<MailQuestionMark />}
                    //   />
                    //   <HoverCardContent
                    //     align="center"
                    //     className="flex gap-0.5 items-center w-46"
                    //   >
                    //     <CircleX className="size-3" />
                    //     <div className="">Your email is not verified</div>
                    //   </HoverCardContent>
                    // </HoverCard>
                    <Tooltip>
                      <TooltipTrigger>
                        <MailQuestionMark />
                      </TooltipTrigger>
                      <TooltipContent side="bottom"
                      className="">
                        <CircleX className="size-3" />
                        <div className="">Your email is not verified</div>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </Link>
        <Card className=" py-0 gap-0 shadow-none">
          <Table>
            <TableHeader>
              <TableRow className="border-0 hover:bg-transparent">
                <TableHead className="h-14 px-5 text-sm font-medium uppercase tracking-wider">
                  Team ↑
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teams.isPending ? (
                <TableRow className="border-0 hover:bg-transparent">
                  <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                    Loading teams...
                  </TableCell>
                </TableRow>
              ) : organizations.length === 0 ? (
                <TableRow className="border-0 hover:bg-transparent">
                  <TableCell className="px-5 py-4 text-sm text-muted-foreground">
                    No teams yet.
                  </TableCell>
                </TableRow>
              ) : (
                organizations.map((t) => {
                  const role =
                    typeof t.metadata?.role === "string"
                      ? t.metadata.role
                      : null;
                  const plan =
                    typeof t.metadata?.plan === "string"
                      ? t.metadata.plan
                      : null;

                  return (
                    <TableRow key={t.id} className="border-0 hover:bg-accent">
                      <TableCell className="px-5 py-4">
                        <Link
                          href={`/teams/${t.id}`}
                          className="flex items-center gap-4"
                        >
                          <span className="grid size-10 place-items-center rounded-sm  text-sm ">
                            {getInitials(t.name)}
                          </span>
                          <span className="flex-1 truncate font-mono text-lg uppercase tracking-wider">
                            {t.name}
                          </span>
                          {role && (
                            <Badge
                              variant="outline"
                              className="rounded-sm px-3 py-1 font-mono text-sm font-bold uppercase tracking-wider"
                            >
                              {role}
                            </Badge>
                          )}
                          {plan && (
                            <Badge
                              variant="outline"
                              className="rounded-sm px-3 py-1 font-mono text-sm font-bold uppercase tracking-wider "
                            >
                              {plan}
                            </Badge>
                          )}
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
      {/* settings tiles */}
      <nav
        aria-label="Account settings"
        className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5"
      >
        {tiles.map(({ href, title, icon: Icon }) => (
          <Link key={href} href={href} className="group block outline-none">
            <Card
              className={cn(
                "py-0 gap-0 shadow-none aspect-square transition-colors group-hover:ring-3 group-focus-visible:ring-accent-foreground",
              )}
            >
              <p
                className={cn(
                  "text-sm font-normal uppercase tracking-wide truncate p-3 text-accent-foreground",
                )}
              >
                {title}
              </p>
              <div className="flex flex-1 items-center justify-center pb-6">
                <Icon
                  className="size-8 text-accent-foreground"
                  strokeWidth={1.75}
                />
              </div>
            </Card>
          </Link>
        ))}
      </nav>
    </div>
  );
}
