import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { SalesOrderActionPage } from "@/app/src/products/accounting/ui/sales/sales-order/action/SalesOrderActionPage";

const PageTitle = "View Sales Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesSalesOrderViewPage() {
  return <SalesOrderActionPage />;
}
