import { DeleteAccountButton } from "@/components/account/DeleteAccountButton";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function DangerZonePage() {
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
        Danger Zone
      </h1>

      <Card className="gap-0 ring-destructive py-0 shadow-none">
        <div className="border-b px-5 py-5">
          <h2 className="text-base font-medium text-destructive">
            Delete my account
          </h2>
          <p className="mt-2 text-xs text-accent-foreground/60">
            This action is permanent
          </p>
        </div>
        <div className="p-5">
          <DeleteAccountButton />
        </div>
      </Card>
    </div>
  );
}
