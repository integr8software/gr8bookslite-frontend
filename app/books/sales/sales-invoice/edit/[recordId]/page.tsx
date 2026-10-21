import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { SalesInvoiceFormPage } from "@gr8books/books/ui/sales/sales-invoice/action/SalesInvoiceFormPage";

const PageTitle = "Edit Sales Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesInvoiceEditPage() {
  return <SalesInvoiceFormPage />;
}


