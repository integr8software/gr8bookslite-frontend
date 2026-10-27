import { TermsOfServicePolicy } from "@gr8books/frontend/public-site/legal/data/LegalPolicyData";
import { LegalPolicyPage } from "@gr8books/frontend/public-site/legal/ui/LegalPolicyPage";

export default function TermsOfServiceForm() {
  return <LegalPolicyPage policy={TermsOfServicePolicy} />;
}
