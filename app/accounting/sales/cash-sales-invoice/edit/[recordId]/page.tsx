import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CashSalesInvoiceAction } from "@/app/src/products/accounting/ui/sales/cash-sales-invoice/Action";

const PageTitle = "Edit Cash Sales Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesCashSalesInvoiceEditPage() {
  return <CashSalesInvoiceAction />;
}


