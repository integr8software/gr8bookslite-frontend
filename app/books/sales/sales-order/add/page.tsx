import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SalesOrderActionPage } from "@gr8books/frontend/products/books/ui/sales/sales-order/action/SalesOrderActionPage";

const PageTitle = "Add Sales Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesOrderAddPage() {
  return <SalesOrderActionPage />;
}
