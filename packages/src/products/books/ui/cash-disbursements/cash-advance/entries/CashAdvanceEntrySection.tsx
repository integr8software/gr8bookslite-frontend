import type { CashAdvanceEntrySectionProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { CashAdvanceAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/entries/CashAdvanceAccountingEntryTable";
import { CashAdvanceMemorandumEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/entries/CashAdvanceMemorandumEntryTable";

export function CashAdvanceEntrySection({
  recordId,
  transactionNo,
  statusSection,
  historySection,
  isView,
  accountCode = "",
  accountTitle = "",
  line,
  recipientSection,
  releaseSection,
  remarks = "",
}: CashAdvanceEntrySectionProps) {
  return (
    <div className="grid gap-5">
      {recipientSection}
      {statusSection}
      {releaseSection}
      {historySection}
      {/* Saved records show the memorandum preview alongside linked voucher journals. */}
      {recordId ? <CashAdvanceAccountingEntryTable recordId={recordId} transactionNo={transactionNo} number={isView ? 9 : 7} accountCode={accountCode} accountTitle={accountTitle} item={line} remarks={remarks} />
        : <CashAdvanceMemorandumEntryTable accountCode={accountCode} accountTitle={accountTitle} items={[line]} remarks={remarks} />}
    </div>
  );
}
