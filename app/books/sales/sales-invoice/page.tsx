import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { SalesInvoiceListPage } from "@gr8books/books/ui/sales/sales-invoice/overview/SalesInvoiceListPage";

const PageTitle = "Sales Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesInvoicePage() {
  return <SalesInvoiceListPage />;
}


