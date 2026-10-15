import { ReportGenerator } from "@/app/src/products/accounting/ui/reports/shared/ReportGenerator";

const reports = [
  "Stock On Hand",
  "Stock Card",
  "Inventory Movement",
  "Inventory Valuation",
  "Inventory Count",
  "Inventory Variance",
  "Goods Receipt",
  "Goods Issue",
  "Inventory Aging",
];

export function InventoryReportsReportPage() {
  return <ReportGenerator section="Inventory Reports" reports={reports} />;
}
