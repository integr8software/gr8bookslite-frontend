import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WorkspaceBillingSubscriptionCompanyPage } from "@gr8books/frontend/platform/ui/workspace/billing-and-subscription/WorkspaceBillingSubscriptionCompanyPage";

export const metadata: Metadata = {
  title: `Company Billing | ${AppName}`,
  description: `Review company billing, invoices, payments, and subscription settings for ${AppName}.`,
};

export default async function BillingAndSubscriptionCompanyPage({ params }: { params: Promise<{ companyId: string }> }) {
  const { companyId } = await params;

  return <WorkspaceBillingSubscriptionCompanyPage companyId={companyId} />;
}
