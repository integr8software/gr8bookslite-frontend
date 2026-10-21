import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { SalesOrderOverviewPage } from "@gr8books/books/ui/sales/sales-order/overview/SalesOrderOverviewPage";

const PageTitle = "Sales Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesOrderPage() {
  return <SalesOrderOverviewPage />;
}
