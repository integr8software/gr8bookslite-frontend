import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BillingInvoiceFormPage } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/form/BillingInvoiceFormPage";

const PageTitle = "View Billing Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingInvoiceViewPage() {
  return <BillingInvoiceFormPage />;
}


