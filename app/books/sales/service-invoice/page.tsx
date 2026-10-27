import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ServiceInvoiceListPage } from "@gr8books/frontend/products/books/ui/sales/service-invoice/overview/ServiceInvoiceListPage";

const PageTitle = "Service Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesServiceInvoicePage() {
  return <ServiceInvoiceListPage />;
}
