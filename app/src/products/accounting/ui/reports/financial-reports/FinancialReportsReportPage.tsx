import { ReportGenerator } from "@/app/src/products/accounting/ui/reports/shared/ReportGenerator";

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
