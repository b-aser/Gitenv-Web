import { feature, plan } from "@birrjs/core";

export const encryptedEnvironments = feature({
  id: "encrypted_environments",
  type: "boolean",
});

export const cliSecretVersioning = feature({
  id: "cli_secret_versioning",
  type: "boolean",
});

export const teamInvitationsRbac = feature({
  id: "team_invitations_rbac",
  type: "boolean",
});

export const free = plan({
  id: "free",
  name: "Free",
  group: "base",
  default: true,
  includes: [encryptedEnvironments(), cliSecretVersioning()],
});

export const pro = plan({
  id: "pro",
  name: "Pro",
  group: "base",
  price: { amount: 10, interval: "monthly" },
  includes: [
    encryptedEnvironments(),
    cliSecretVersioning(),
    teamInvitationsRbac(),
  ],
});

export const business = plan({
  id: "business",
  name: "Business",
  group: "base",
  price: { amount: 90, interval: "monthly" },
  includes: [
    encryptedEnvironments(),
    cliSecretVersioning(),
    teamInvitationsRbac(),
  ],
});

export type PlanId = typeof free.id | typeof pro.id | typeof business.id;

export interface PlanOption {
  id: PlanId;
  name: string;
  label: string;
  badge?: string;
  users: string;
  auditLogs: string;
  price: string;
  monthlySubtitle: string;
  footerBadge: string;
  footerNote: string;
  seats: number;
  auditLogDays: number;
  available: boolean;
}

export interface PlanFeatureRow {
  label: string;
  free: string;
  pro: string;
  business: string;
}

export const PLANS: PlanOption[] = [
  {
    id: free.id,
    name: free.name,
    label: "FREE",
    badge: "1 USER",
    users: "1",
    auditLogs: "5 days",
    price: "$0",
    monthlySubtitle: "$0 / month",
    footerBadge: "FREE PLAN",
    footerNote: "No credit card required",
    seats: 1,
    auditLogDays: 5,
    available: true,
  },
  {
    id: pro.id,
    name: pro.name,
    label: "PRO",
    badge: "$10 / SEAT",
    users: "1+",
    auditLogs: "30 days",
    price: "$10/seat",
    monthlySubtitle: "$10 / additional seat / month",
    footerBadge: "PRO PLAN",
    footerNote: "$10 per additional seat",
    seats: 1,
    auditLogDays: 30,
    available: false,
  },
  {
    id: business.id,
    name: business.name,
    label: "BUSINESS",
    badge: "10 SEATS",
    users: "10+",
    auditLogs: "90 days",
    price: "$90",
    monthlySubtitle: "$90 / 10 seats / month",
    footerBadge: "BUSINESS PLAN",
    footerNote: "$90 per 10 seats",
    seats: 10,
    auditLogDays: 90,
    available: false,
  },
];

export const FEATURE_ROWS: PlanFeatureRow[] = [
  {
    label: "Included seats",
    free: "1 user",
    pro: "1 + $10/seat",
    business: "10 seats ($90)",
  },
  {
    label: "Audit log retention",
    free: "5 days",
    pro: "30 days",
    business: "90 days",
  },
  {
    label: "Encrypted environments",
    free: "Unlimited",
    pro: "Unlimited",
    business: "Unlimited",
  },
  {
    label: "CLI & secret versioning",
    free: "Included",
    pro: "Included",
    business: "Included",
  },
  {
    label: "Team invitations & RBAC",
    free: "—",
    pro: "Included",
    business: "Included",
  },
];
