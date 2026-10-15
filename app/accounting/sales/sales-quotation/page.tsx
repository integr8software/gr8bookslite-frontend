import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { SalesQuotationOverviewPage } from "@/app/src/products/accounting/ui/sales/sales-quotation/overview/SalesQuotationOverviewPage";

const PageTitle = "Sales Quotation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesQuotationPage() {
  return <SalesQuotationOverviewPage />;
}
