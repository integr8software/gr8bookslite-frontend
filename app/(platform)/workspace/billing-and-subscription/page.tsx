import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WorkspaceBillingSubscriptionPage } from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingSubscriptionPage";

export const metadata: Metadata = {
  title: `Billing & Subscription | ${AppName}`,
  description: `Workspace billing, card selection, pricing, and promotion application for ${AppName}.`,
};

export default function BillingAndSubscriptionPage() {
  return <WorkspaceBillingSubscriptionPage />;
}
