import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { SalesOrderActionPage } from "@/app/src/products/accounting/ui/sales/sales-order/action/SalesOrderActionPage";

const PageTitle = "Add Sales Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesOrderAddPage() {
  return <SalesOrderActionPage />;
}
