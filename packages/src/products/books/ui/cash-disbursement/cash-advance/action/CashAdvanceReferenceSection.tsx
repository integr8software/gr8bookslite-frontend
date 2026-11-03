import { createCashAdvanceReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
export function CashAdvanceReferenceSection({
  isError,
  isLoading,
  onRetry,
  summary,
  transactionNo,
}: {
  isError: boolean;
  isLoading: boolean;
  onRetry: () => void;
  summary?: SettlementSummary;
  transactionNo?: string;
}) {
  if (!transactionNo) {
    return <ModuleReferenceTable rowNumberColumnWidth={48} rows={[]} number={3} collapsible matchDataEntrySizing showAmount />;
  }
  if (isLoading || isError || !summary) {
    return <TransactionSection number={3} title="Reference Information" collapsible>
      {isLoading ? <p role="status" className="text-sm">Loading references…</p>
        : isError ? <p role="alert" className="text-sm">Could not load references. <button type="button" className="underline" onClick={onRetry}>Retry</button></p>
        : null}
    </TransactionSection>;
  }

  return <ModuleReferenceTable rowNumberColumnWidth={48} rows={createCashAdvanceReferenceRows(summary)} number={3} collapsible matchDataEntrySizing showAmount />;
}
