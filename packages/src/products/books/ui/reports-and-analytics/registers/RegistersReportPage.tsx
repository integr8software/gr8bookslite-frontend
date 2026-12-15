import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = [
  "Check Register",
  "Cash Receipt Register",
  "Cash Disbursement Register",
  "Sales Register",
  "Purchase Register",
  "Billing Register",
  "Petty Cash Register",
];

export function RegistersReportPage() {
  return <ReportGenerator section="Registers" reports={reports} />;
}
