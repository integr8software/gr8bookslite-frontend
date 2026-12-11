import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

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
