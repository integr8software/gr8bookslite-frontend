import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = [
  "General Journal",
  "Cash Receipts Journal",
  "Cash Disbursement Journal",
  "Sales Journal",
  "Purchase Journal",
  "Accounts Payable Journal",
  "Inventory Journal",
];

export function AccountingBooksJournalsReportPage() {
  return <ReportGenerator section="Accounting Books & Journals" reports={reports} />;
}
