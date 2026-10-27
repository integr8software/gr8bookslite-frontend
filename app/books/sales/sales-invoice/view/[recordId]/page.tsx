import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SalesInvoiceFormPage } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/action/SalesInvoiceFormPage";

const PageTitle = "View Sales Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesInvoiceViewPage() {
  return <SalesInvoiceFormPage />;
}


