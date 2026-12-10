"use client";
import { authClient, useSession } from "@/lib/auth-client";
import { PlanId } from "@/lib/birrjs-plans";
import { CreatedTeam, NewTeamWizardProps } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ShieldPlus,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { cn } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";
import Link from "next/link";
import z from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Label } from "../ui/label";
import { Input } from "../ui/input";

type WizardStep = "plan" | "details" | "welcome";

const formSchema = z.object({
  name: z
    .string()
    .min(1, "Team name is required")
    .max(60, "Maximum character 60"),
  email: z.string().email("Invalid email"),
});

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function NewTeamWizard({
  plans,
  featureRows,
}: NewTeamWizardProps) {
  const router = useRouter();
  const { data: session } = useSession();

  const [step, setStep] = useState<WizardStep>("plan");
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>("free");

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTeam, setCreatedTeam] = useState<CreatedTeam | null>(null);

  const selectedPlan =
    plans.find((plan) => plan.id === selectedPlanId) ?? plans[0];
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

  const handleFinish = () => {
    router.push("/dashboard");
    router.refresh();
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: userEmail,
    },
  });

  useEffect(() => {
    if (userEmail) {
      form.setValue("email", userEmail, { shouldValidate: true });
    }
  }, [form, userEmail]);

  const watchedName = useWatch({ control: form.control, name: "name" }) ?? "";
  const derivedSlug = toSlug(watchedName);
  const displayError =
    error ??
    form.formState.errors.name?.message ??
    form.formState.errors.email?.message ??
    null;

  async function handleCreateFreeTeam(data: z.infer<typeof formSchema>) {
    if (!selectedPlan.available) return;

    const trimmedName = data.name.trim();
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

      const activeResult = await authClient.organization.setActive({
        organizationId: result.data.id,
      });

      if (activeResult.error) {
        setError(
          activeResult.error.message ||
            "Team created, but failed to switch active team.",
        );
        return;
      }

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
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-background text-foreground">
      {/* Top Nav */}
      <header className="flex h-14 shrink-0 items-center px-6">
        {step !== "welcome" && (
          <Button
            variant="link"
            onClick={handleBack}
            className="text-accent-foreground"
          >
            <ChevronLeft className="size-3" aria-hidden />
            Back
          </Button>
        )}
      </header>

      {/* Main stage */}
      <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8">
        {step === "plan" && (
          <div className="flex w-full max-w-150 flex-col items-center">
            <h1 className="mb-6 text-center text-xl font-semibold tracking-tight sm:text-2xl">
              Choose your plan
            </h1>
            <div className="w-full border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border bg-muted/40 hover:bg-muted/40 text-xs">
                    <TableHead className="h-9 px-3 font-mono font-medium uppercase tracking-wider text-muted-foreground">
                      Plan
                    </TableHead>
                    <TableHead className="h-9 px-3 font-mono font-medium uppercase tracking-wider text-muted-foreground">
                      Users
                    </TableHead>
                    <TableHead className="h-9 px-3 font-mono font-medium uppercase tracking-wider text-muted-foreground">
                      Audit Logs
                    </TableHead>
                    <TableHead className="h-9 px-3 font-mono font-medium uppercase tracking-wider text-muted-foreground">
                      Price
                    </TableHead>
                    <TableHead></TableHead>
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
                          if (e.key === "Error" || e.key === " ") {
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
                        <TableCell className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                              {plan.label}
                            </span>
                            {plan.id === "free" && (
                              <Badge
                                variant="outline"
                                className="text-primary border-primary"
                              >
                                1 USER
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-3 py-3 text-xs text-muted-foreground">
                          {plan.users}
                        </TableCell>
                        <TableCell className="px-3 py-3 text-xs text-muted-foreground">
                          {plan.auditLogs}
                        </TableCell>
                        <TableCell className="px-3 py-3 text-xs text-muted-foreground">
                          {plan.price}
                        </TableCell>
                        <TableCell className="w-10 py-3 pr-4! text-right">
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
            <Link href="/price" className="mt-4">
              <Button
                variant="link"
                className="items-center text-accent-foreground/50"
              >
                Compare all features
                <ArrowUpRight className="size-3" aria-hidden />
              </Button>
            </Link>
          </div>
        )}

        {step === "details" && (
          <form
            id="new-team-form"
            onSubmit={form.handleSubmit(handleCreateFreeTeam)}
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
              <div className="mt-5 flex flex-col items-center border border-border bg-muted/50 p-3 text-center text-xs text-muted-foreground">
                <p>
                  {selectedPlan.name} billing is comming soon. Slect the Free
                  plan to create a 1-user team right now.
                </p>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => setSelectedPlanId("free")}
                  className="underline underline-offset-4"
                >
                  Switch to Free plan
                </Button>
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="team-name"
                    className="tex-xs text-muted-foreground"
                  >
                    Team name
                  </Label>
                  {derivedSlug && (
                    <span className="font-mono text-xs text-muted-foreground">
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
                  disabled={!selectedPlan.available || isSubmitting}
                  {...form.register("name", {
                    onChange: () => {
                      if (error) setError(null);
                    },
                  })}
                  aria-invalid={Boolean(displayError)}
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

              {displayError && (
                <p role="alert" className="text-xs text-destructive">
                  {displayError}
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
                  <Badge
                    variant="outline"
                    className="text-primary border-primary"
                  >
                    {selectedPlan.badge}
                  </Badge>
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
            <Button type="button" variant="outline" onClick={handleFinish} className="mt-5 inline-flex items-center gap-1 text-xs">
              Continue
              <ChevronRight className="size-3.5" aria-hidden />
            </Button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="flex shrink-0 items-center justify-between border-t border-border bg-background px-6 py-4">
        {step === "plan" && (
          <>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Selected Plan</span>
              <span className="font-semibold">{selectedPlan.name}</span>
              {selectedPlan.badge && (
                <Badge
                  variant="outline"
                  className="text-primary border-primary"
                >
                  {selectedPlan.badge}
                </Badge>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setStep("details")}
              className="font-mono text-xs font-semibold uppercase tracking-wider px-6"
            >
              Continue
              <ChevronRight className="size-3" aria-hidden />
            </Button>
          </>
        )}
        {step === "details" && (
          <>
            <div className="flex items-center gap-2.5 text-xs">
              <Badge variant="outline" className="text-primary border-primary">
                {selectedPlan.available
                  ? selectedPlan.footerBadge
                  : "COMING SOON"}
              </Badge>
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
    </div>
  );
}
