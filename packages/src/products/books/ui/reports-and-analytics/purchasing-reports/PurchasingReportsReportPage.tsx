import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = ["Purchase Request", "Purchase Order", "Purchase Summary", "Purchase by Supplier", "Receiving Reports"];

export function PurchasingReportsReportPage() {
  return <ReportGenerator section="Purchasing Reports" reports={reports} />;
}
