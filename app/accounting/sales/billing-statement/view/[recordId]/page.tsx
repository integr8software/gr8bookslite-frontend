import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BillingStatementActionPage } from "@/app/src/products/accounting/ui/sales/billing-statement/form/BillingStatementActionPage";

const PageTitle = "View Billing Statement";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingStatementViewPage() {
  return <BillingStatementActionPage />;
}


