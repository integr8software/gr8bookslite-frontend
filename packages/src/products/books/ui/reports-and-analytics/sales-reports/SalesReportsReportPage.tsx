import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = [
  "Sales Summary",
  "Sales by Item",
  "Sales by Customer",
  "Sales by Branch / Warehouse",
  "Sales Order Reports",
  "Gross Profit Analysis",
];

export function SalesReportsReportPage() {
  return <ReportGenerator section="Sales Reports" reports={reports} />;
}
