import { TermsOfServicePolicy } from "@/app/src/public-site/legal/data/LegalPolicyData";
import { LegalPolicyPage } from "@/app/src/public-site/legal/ui/LegalPolicyPage";

export default function TermsOfServiceForm() {
  return <LegalPolicyPage policy={TermsOfServicePolicy} />;
}
