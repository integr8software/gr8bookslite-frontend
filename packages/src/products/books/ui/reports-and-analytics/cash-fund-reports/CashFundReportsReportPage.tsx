import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = ["Cash Position", "Revolving Fund Reports", "Cash Advance Reports", "Bank Reconciliation"];
const pettyCashReports = [
  "Petty Cash Voucher Register",
  "Petty Cash Replenishment Report",
  "PCF/RF Count Sheet",
  "Petty Cash Fund Summary",
  "Petty Cash Over / Short Report",
];

export function CashFundReportsReportPage() {
  return (
    <ReportGenerator
      section="Cash & Fund Reports"
      reports={reports}
      reportGroups={[{ label: "Petty Cash Reports", reports: pettyCashReports }]}
    />
  );
}
