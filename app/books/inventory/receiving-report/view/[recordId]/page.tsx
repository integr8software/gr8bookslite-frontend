import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { ReceivingReportActionPage } from "@gr8books/books/ui/inventory/receiving-report/action/ReceivingReportActionPage";

const PageTitle = "View Receiving Report";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryReceivingReportViewPage() {
  return <ReceivingReportActionPage />;
}


