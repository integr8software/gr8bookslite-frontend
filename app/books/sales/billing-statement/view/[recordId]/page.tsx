import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { BillingStatementActionPage } from "@gr8books/books/ui/sales/billing-statement/form/BillingStatementActionPage";

const PageTitle = "View Billing Statement";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingStatementViewPage() {
  return <BillingStatementActionPage />;
}


