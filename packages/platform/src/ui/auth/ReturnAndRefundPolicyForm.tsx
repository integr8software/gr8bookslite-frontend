import { ReturnAndRefundPolicy } from "@gr8books/public-site/legal/data/LegalPolicyData";
import { LegalPolicyPage } from "@gr8books/public-site/legal/ui/LegalPolicyPage";

export default function ReturnAndRefundPolicyForm() {
  return <LegalPolicyPage policy={ReturnAndRefundPolicy} />;
}
