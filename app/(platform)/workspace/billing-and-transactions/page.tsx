import { redirect } from "next/navigation";
import { WorkspaceBillingSubscriptionHref } from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";

export default function BillingAndTransactionsRedirectPage() {
  redirect(WorkspaceBillingSubscriptionHref);
}
