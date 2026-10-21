import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { SalesQuotationOverviewPage } from "@gr8books/books/ui/sales/sales-quotation/overview/SalesQuotationOverviewPage";

const PageTitle = "Sales Quotation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesQuotationPage() {
  return <SalesQuotationOverviewPage />;
}
