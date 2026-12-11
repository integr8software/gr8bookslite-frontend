import { ReportGenerator } from "@gr8books/frontend/products/books/ui/reports-and-analytics/shared/ReportGenerator";

const reports = ["Accounts Receivable Aging", "Statement of Account", "Customer Ledger", "Collection Summary", "Post-Dated Check Reports"];

export function ReceivablesCollectionsReportPage() {
  return <ReportGenerator section="Receivables & Collections" reports={reports} />;
}
