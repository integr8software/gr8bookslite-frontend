import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = [
  "Trial Balance",
  "Balance Sheet",
  "Income Statement",
  "Cash Flow",
  "Statement of Changes in Equity",
  "General Ledger",
  "Subsidiary Ledger",
];

export function FinancialReportsReportPage() {
  return <ReportGenerator section="Financial Reports" reports={reports} />;
}
