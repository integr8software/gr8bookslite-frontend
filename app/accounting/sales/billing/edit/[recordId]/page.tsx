import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BillingActionPage } from "@/app/src/products/accounting/ui/sales/billing/form/BillingActionPage";

const PageTitle = "Edit Billing";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingEditPage() {
  return <BillingActionPage />;
}
