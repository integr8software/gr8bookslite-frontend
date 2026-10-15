import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { WorkspaceBillingSubscriptionPage } from "@/app/src/platform/workspace/ui/billing-and-subscription/WorkspaceBillingSubscriptionPage";

export const metadata: Metadata = {
  title: `Billing & Subscription | ${AppName}`,
  description: `Workspace billing, card selection, pricing, and promotion application for ${AppName}.`,
};

export default function BillingAndSubscriptionPage() {
  return <WorkspaceBillingSubscriptionPage />;
}
