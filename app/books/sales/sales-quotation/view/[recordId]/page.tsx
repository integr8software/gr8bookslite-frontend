import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SalesQuotationActionPage } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/action/SalesQuotationActionPage";

const PageTitle = "View Sales Quotation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesQuotationViewPage() {
  return <SalesQuotationActionPage />;
}
