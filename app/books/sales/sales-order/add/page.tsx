import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { SalesOrderActionPage } from "@gr8books/books/ui/sales/sales-order/action/SalesOrderActionPage";

const PageTitle = "Add Sales Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesOrderAddPage() {
  return <SalesOrderActionPage />;
}
