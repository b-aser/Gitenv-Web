"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ShieldPlus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authClient, useSession } from "@/lib/auth-client";
import type { PlanFeatureRow, PlanId, PlanOption } from "@/lib/birrjs-plans";
import { cn } from "@/lib/utils";

type WizardStep = "plan" | "details" | "welcome";

const softPillClass =
  "inline-flex items-center rounded-none border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface CreatedTeam {
  id: string;
  name: string;
  slug: string;
  createdAt: Date | string;
}

interface NewTeamWizardProps {
  plans: PlanOption[];
  featureRows: PlanFeatureRow[];
}

export default function NewTeamWizard({
  plans,
  featureRows,
}: NewTeamWizardProps) {
  const router = useRouter();
  const { data: session } = useSession();

  const [step, setStep] = React.useState<WizardStep>("plan");
  const [selectedPlanId, setSelectedPlanId] = React.useState<PlanId>("free");
  const [compareOpen, setCompareOpen] = React.useState(false);

  const [teamName, setTeamName] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [createdTeam, setCreatedTeam] = React.useState<CreatedTeam | null>(
    null,
  );

  const selectedPlan =
    plans.find((plan) => plan.id === selectedPlanId) ?? plans[0];
  const derivedSlug = toSlug(teamName);
  const userEmail = session?.user?.email ?? "";

  const handleBack = () => {
    setError(null);
    if (step === "details") {
      setStep("plan");
      return;
    }
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/account/teams");
    }
  };

  const handleCreateFreeTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan.available) return;

    const trimmedName = teamName.trim();
    const slug = toSlug(trimmedName);

    if (trimmedName.length < 2 || slug.length < 2) {
      setError("Enter a team name with at least 2 alphanumeric characters.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const result = await authClient.organization.create({
        name: trimmedName,
        slug,
        metadata: {
          plan: selectedPlan.id,
          seats: selectedPlan.seats,
          auditLogDays: selectedPlan.auditLogDays,
        },
      });

      if (result.error) {
        setError(
          result.error.message ||
            "Could not create team. Try a different team name.",
        );
        return;
      }

      if (!result.data) {
        setError("Team creation returned an empty response.");
        return;
      }

      await authClient.organization.setActive({
        organizationId: result.data.id,
      });

      setCreatedTeam({
        id: result.data.id,
        name: result.data.name,
        slug: result.data.slug,
        createdAt: result.data.createdAt ?? new Date().toISOString(),
      });
      setStep("welcome");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create team.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinish = () => {
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-background text-foreground">
      {/* Top navigation */}
      <header className="flex h-14 shrink-0 items-center px-6">
        {step !== "welcome" && (
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="size-3.5" aria-hidden />
            <span>Back</span>
          </button>
        )}
      </header>

      {/* Main centered stage */}
      <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8">
        {step === "plan" && (
          <div className="flex w-full max-w-150 flex-col items-center">
            <h1 className="mb-6 text-center text-xl font-semibold tracking-tight sm:text-2xl">
              Choose your plan
            </h1>

            <div className="w-full border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border bg-muted/30 hover:bg-muted/30 text-xs">
                    <TableHead className="h-9 px-4 font-mono  font-medium uppercase tracking-wider text-muted-foreground">
                      Plan
                    </TableHead>
                    <TableHead className="h-9 px-3 font-mono  font-medium uppercase tracking-wider text-muted-foreground">
                      Users
                    </TableHead>
                    <TableHead className="h-9 px-3 font-mono font-medium uppercase tracking-wider text-muted-foreground">
                      Audit Logs
                    </TableHead>
                    <TableHead className="h-9 px-3 text-right font-medium uppercase tracking-wider text-muted-foreground">
                      Price
                    </TableHead>
                    <TableHead className="h-9 w-10 pr-4" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {plans.map((plan) => {
                    const isSelected = plan.id === selectedPlanId;
                    return (
                      <TableRow
                        key={plan.id}
                        role="radio"
                        aria-checked={isSelected}
                        tabIndex={0}
                        onClick={() => setSelectedPlanId(plan.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedPlanId(plan.id);
                          }
                        }}
                        className={cn(
                          "cursor-pointer border-b border-border last:border-b-0 transition-colors",
                          isSelected
                            ? "bg-muted/60 hover:bg-muted/60"
                            : "hover:bg-muted/30",
                        )}
                      >
                        <TableCell className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                              {plan.label}
                            </span>
                            {plan.id === "free" && (
                              <span className={softPillClass}>1 USER</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-3.5 text-xs text-muted-foreground">
                          {plan.users}
                        </TableCell>
                        <TableCell className="px-3 py-3.5 text-xs text-muted-foreground">
                          {plan.auditLogs}
                        </TableCell>
                        <TableCell className="px-3 py-3.5 text-right font-mono text-xs font-medium">
                          {plan.price}
                        </TableCell>
                        <TableCell className="w-10 py-3.5 pr-4! text-right">
                          <div className="flex justify-end">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => setSelectedPlanId(plan.id)}
                              aria-label={`Select ${plan.name} plan`}
                              onClick={(e) => e.stopPropagation()}
                              className="after:inset-0"
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="mt-4 inline-flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              <span>Compare all features</span>
              <ArrowUpRight className="size-3" aria-hidden />
            </button>
          </div>
        )}

        {step === "details" && (
          <form
            id="new-team-form"
            onSubmit={handleCreateFreeTeam}
            className="flex w-full max-w-[300px] flex-col"
          >
            <div className="text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest">
                {selectedPlan.label} PLAN
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedPlan.monthlySubtitle}
              </p>
            </div>

            {!selectedPlan.available && (
              <div className="mt-5 border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                <p>
                  {selectedPlan.name} billing is coming soon. Select the Free
                  plan to create a 1-user team right now.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedPlanId("free")}
                  className="mt-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary underline underline-offset-4 hover:opacity-80"
                >
                  Switch to Free plan
                </button>
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="team-name"
                    className="text-xs text-muted-foreground"
                  >
                    Team name
                  </Label>
                  {derivedSlug && (
                    <span className="font-mono text-[11px] text-muted-foreground/75">
                      /{derivedSlug}
                    </span>
                  )}
                </div>
                <Input
                  id="team-name"
                  type="text"
                  autoFocus
                  autoComplete="organization"
                  placeholder="acme"
                  value={teamName}
                  disabled={!selectedPlan.available || isSubmitting}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    if (error) setError(null);
                  }}
                  aria-invalid={Boolean(error)}
                  className="h-9 bg-background text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="contact-email"
                  className="text-xs text-muted-foreground"
                >
                  Contact email
                </Label>
                <Input
                  id="contact-email"
                  type="email"
                  readOnly
                  tabIndex={-1}
                  value={userEmail}
                  className="h-9 cursor-default bg-muted/60 text-sm text-muted-foreground focus-visible:border-input focus-visible:ring-0 dark:bg-muted/40"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>
          </form>
        )}

        {step === "welcome" && createdTeam && (
          <div className="flex w-full max-w-[380px] flex-col items-center">
            <h1 className="flex items-center justify-center gap-2 text-xl font-semibold tracking-tight sm:text-2xl">
              <span>Welcome to Gitenv</span>
              <ShieldPlus className="size-5" aria-hidden />
            </h1>

            <div className="mt-6 w-full divide-y divide-border border border-border bg-card text-xs">
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Plan</span>
                  <span className={softPillClass}>1 USER</span>
                </div>
                <span className="font-mono font-semibold uppercase tracking-wider">
                  {selectedPlan.label}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="font-semibold">Team</span>
                <span className="truncate text-muted-foreground">
                  {createdTeam.name}
                  {userEmail ? ` (${userEmail})` : ""}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="font-semibold">Invoice</span>
                <div className="flex items-center gap-1.5">
                  <span>$0</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="mt-5 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>Continue</span>
              <ChevronRight className="size-3.5" aria-hidden />
            </button>
          </div>
        )}
      </main>

      {/* Bottom sticky bar */}
      <footer className="flex shrink-0 items-center justify-between border-t border-border bg-background px-6 py-4">
        {step === "plan" && (
          <>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Selected Plan:</span>
              <span className="font-semibold">{selectedPlan.name}</span>
              {selectedPlan.badge && (
                <span className={softPillClass}>{selectedPlan.badge}</span>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => {
                setError(null);
                setStep("details");
              }}
              className="font-mono text-xs font-semibold uppercase tracking-wider"
            >
              <span>Continue</span>
              <ChevronRight className="size-3.5" aria-hidden />
            </Button>
          </>
        )}

        {step === "details" && (
          <>
            <div className="flex items-center gap-2.5 text-xs">
              <span className={softPillClass}>
                {selectedPlan.available
                  ? selectedPlan.footerBadge
                  : "COMING SOON"}
              </span>
              <span className="text-muted-foreground">
                {selectedPlan.available
                  ? selectedPlan.footerNote
                  : "Paid checkout is not enabled yet"}
              </span>
            </div>

            <Button
              type="submit"
              form="new-team-form"
              variant="outline"
              size="lg"
              disabled={!selectedPlan.available || isSubmitting}
              className="font-mono text-xs font-semibold uppercase tracking-wider"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <span>Create</span>
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </>
              )}
            </Button>
          </>
        )}

        {step === "welcome" && (
          <>
            <div />
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleFinish}
              className="font-mono text-xs font-semibold uppercase tracking-wider"
            >
              <span>Continue</span>
              <ChevronRight className="size-3.5" aria-hidden />
            </Button>
          </>
        )}
      </footer>

      {/* Compare all features modal */}
      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-mono text-xs uppercase tracking-wider">
              Compare all features
            </DialogTitle>
            <DialogDescription>
              Start on Free for a single user, or scale seats and audit history
              with Pro and Business.
            </DialogDescription>
          </DialogHeader>

          <div className="border border-border">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border bg-muted/30 hover:bg-muted/30">
                  <TableHead className="h-9 px-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Feature
                  </TableHead>
                  <TableHead className="h-9 px-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Free
                  </TableHead>
                  <TableHead className="h-9 px-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Pro
                  </TableHead>
                  <TableHead className="h-9 px-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Business
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {featureRows.map((row) => (
                  <TableRow
                    key={row.label}
                    className="border-b border-border last:border-b-0"
                  >
                    <TableCell className="px-3 py-2.5 text-xs font-medium">
                      {row.label}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-xs text-muted-foreground">
                      {row.free}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-xs text-muted-foreground">
                      {row.pro}
                    </TableCell>
                    <TableCell className="px-3 py-2.5 text-xs text-muted-foreground">
                      {row.business}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
