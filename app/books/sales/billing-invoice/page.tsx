import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BillingInvoiceListPage } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/overview/BillingInvoiceListPage";

const PageTitle = "Billing Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingInvoicePage() {
  return <BillingInvoiceListPage />;
}


