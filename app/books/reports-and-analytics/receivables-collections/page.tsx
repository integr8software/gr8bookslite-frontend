import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ReceivablesCollectionsReportPage } from "@gr8books/frontend/products/books/ui/reports-and-analytics/receivables-collections/ReceivablesCollectionsReportPage";

const PageTitle = "Receivables & Collections";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ReceivablesCollectionsModulePage() {
  return <ReceivablesCollectionsReportPage />;
}
