import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ServiceInvoiceActionPage } from "@gr8books/frontend/products/books/ui/sales/service-invoice/form/ServiceInvoiceActionPage";

const PageTitle = "Edit Service Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesServiceInvoiceEditPage() {
  return <ServiceInvoiceActionPage />;
}
