import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ReceivablesCollectionsReportPage } from "@/app/src/products/accounting/ui/reports/receivables-collections/ReceivablesCollectionsReportPage";

const PageTitle = "Receivables & Collections";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ReceivablesCollectionsModulePage() {
  return <ReceivablesCollectionsReportPage />;
}
