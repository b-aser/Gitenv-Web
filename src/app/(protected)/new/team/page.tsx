import NewTeamWizard from "@/components/teams/NewTeamWizard";
import { FEATURE_ROWS, PLANS } from "@/lib/birrjs-plans";

export default function NewTeamPage() {
  return <NewTeamWizard plans={PLANS} featureRows={FEATURE_ROWS} />;
}
