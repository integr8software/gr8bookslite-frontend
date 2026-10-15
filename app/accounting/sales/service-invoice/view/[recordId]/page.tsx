import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ServiceInvoiceActionPage } from "@/app/src/products/accounting/ui/sales/service-invoice/form/ServiceInvoiceActionPage";

const PageTitle = "View Service Invoice";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesServiceInvoiceViewPage() {
  return <ServiceInvoiceActionPage />;
}
