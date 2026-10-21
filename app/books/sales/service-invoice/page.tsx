import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { ServiceInvoiceListPage } from "@gr8books/books/ui/sales/service-invoice/overview/ServiceInvoiceListPage";

const PageTitle = "Service Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesServiceInvoicePage() {
  return <ServiceInvoiceListPage />;
}
