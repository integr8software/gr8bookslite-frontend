import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { SalesQuotationActionPage } from "@/app/src/products/accounting/ui/sales/sales-quotation/action/SalesQuotationActionPage";

const PageTitle = "Edit Sales Quotation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesQuotationEditPage() {
  return <SalesQuotationActionPage />;
}
