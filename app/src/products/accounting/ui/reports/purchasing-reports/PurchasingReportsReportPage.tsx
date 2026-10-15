import { ReportGenerator } from "@/app/src/products/accounting/ui/reports/shared/ReportGenerator";

const reports = ["Purchase Request", "Purchase Order", "Purchase Summary", "Purchase by Supplier", "Receiving Reports"];

export function PurchasingReportsReportPage() {
  return <ReportGenerator section="Purchasing Reports" reports={reports} />;
}
