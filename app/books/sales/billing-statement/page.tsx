import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { BillingStatementOverviewPage } from "@gr8books/books/ui/sales/billing-statement/overview/BillingStatementOverviewPage";

const PageTitle = "Billing Statement";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingStatementPage() {
  return <BillingStatementOverviewPage />;
}


