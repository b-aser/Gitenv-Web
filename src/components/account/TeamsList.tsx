"use client";
import Link from "next/link";
import { Card } from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Badge } from "../ui/badge";
import { authClient } from "@/lib/auth-client";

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

export default function TeamsList() {
  const teams = authClient.useListOrganizations();
  const organizations = teams.data ?? [];
  return (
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
                typeof t.metadata?.role === "string" ? t.metadata.role : null;
              const plan =
                typeof t.metadata?.plan === "string" ? t.metadata.plan : null;

              return (
                <TableRow key={t.id} className="border-0 hover:bg-accent">
                  <TableCell className="px-5 py-4">
                    <Link
                      href={`/teams/${t.slug}`}
                      className="flex items-center gap-4"
                    >
                      <span className="grid size-10 place-items-center rounded-sm  text-sm ">
                        {getInitials(t.name)}
                      </span>
                      <span className="flex-1 truncate font-mono text-lg uppercase tracking-wider">
                        {t.slug.toUpperCase()}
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
  );
}
