import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BillingInvoiceListPage } from "@/app/src/products/accounting/ui/sales/billing-invoice/overview/BillingInvoiceListPage";

const PageTitle = "Billing Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingInvoicePage() {
  return <BillingInvoiceListPage />;
}


