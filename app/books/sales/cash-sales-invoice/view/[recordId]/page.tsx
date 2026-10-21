import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CashSalesInvoiceAction } from "@gr8books/books/ui/sales/cash-sales-invoice/Action";

const PageTitle = "View Cash Sales Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesCashSalesInvoiceViewPage() {
  return <CashSalesInvoiceAction />;
}


