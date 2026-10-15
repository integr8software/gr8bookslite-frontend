import { redirect } from "next/navigation";
import { WorkspaceBillingSubscriptionHref } from "@/app/src/platform/workspace/constants/billing-and-subscription/WorkspaceBillingSubscriptionConstants";

export default function BillingAndTransactionsRedirectPage() {
  redirect(WorkspaceBillingSubscriptionHref);
}
