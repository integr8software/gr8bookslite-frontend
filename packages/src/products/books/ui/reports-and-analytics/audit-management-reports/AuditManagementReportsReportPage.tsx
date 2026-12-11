import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = [
  "Audit Trail",
  "Approval History",
  "Unserved / Open Transactions",
  "Exception Reports",
  "Profitability Reports",
  "Management Summary",
];

export function AuditManagementReportsReportPage() {
  return <ReportGenerator section="Audit & Management Reports" reports={reports} />;
}
