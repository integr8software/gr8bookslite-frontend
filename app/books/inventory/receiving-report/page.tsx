import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ReceivingReportListPage } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/overview/ReceivingReportListPage";

const PageTitle = "Receiving Report";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryReceivingReportPage() {
  return <ReceivingReportListPage />;
}
