import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { BillingListPage } from "@gr8books/books/ui/sales/billing/overview/BillingListPage";

const PageTitle = "Billing";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingPage() {
  return <BillingListPage />;
}


