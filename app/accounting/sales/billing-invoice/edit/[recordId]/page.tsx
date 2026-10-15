import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BillingInvoiceFormPage } from "@/app/src/products/accounting/ui/sales/billing-invoice/form/BillingInvoiceFormPage";

const PageTitle = "Edit Billing Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesBillingInvoiceEditPage() {
  return <BillingInvoiceFormPage />;
}


