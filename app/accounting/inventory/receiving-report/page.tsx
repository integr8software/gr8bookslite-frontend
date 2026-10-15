import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ReceivingReportListPage } from "@/app/src/products/accounting/ui/inventory/receiving-report/overview/ReceivingReportListPage";

const PageTitle = "Receiving Report";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryReceivingReportPage() {
  return <ReceivingReportListPage />;
}
