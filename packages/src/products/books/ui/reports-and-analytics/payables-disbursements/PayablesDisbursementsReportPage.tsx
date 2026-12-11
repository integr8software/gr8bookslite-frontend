import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = [
  "Accounts Payable Aging",
  "Supplier Ledger",
  "APV Register",
  "Payment Reports",
  "Cash Advance Reports",
  "Advances to Suppliers",
];

export function PayablesDisbursementsReportPage() {
  return <ReportGenerator section="Payables & Disbursements" reports={reports} />;
}
