import { PlanFeatureRow, PlanOption } from "./birrjs-plans";

export interface NewTeamWizardProps {
  plans: PlanOption[];
  featureRows: PlanFeatureRow[];
}

export interface CreatedTeam {
  id: string;
  name: string;
  slug: string;
  createdAt: Date | string;
}
