import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BillingActionPage } from "@gr8books/frontend/products/books/ui/sales/billing/form/BillingActionPage";

const PageTitle = "Add Billing";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingAddPage() {
  return <BillingActionPage />;
}


