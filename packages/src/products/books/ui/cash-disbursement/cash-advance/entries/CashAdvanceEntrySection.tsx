import type { CashAdvanceEntrySectionProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { CashAdvanceAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceAccountingEntryTable";
import { CashAdvanceMemorandumEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceMemorandumEntryTable";

export function CashAdvanceEntrySection({
  recordId,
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
      {historySection ? <div className="grid min-w-0 gap-4 xl:grid-cols-[2fr_3fr]">{releaseSection}{historySection}</div> : releaseSection}
      {/* Before save, preview the Advance Account postings; saved records show the linked vouchers' journals. */}
      {recordId ? <CashAdvanceAccountingEntryTable recordId={recordId} number={isView ? 8 : 6} />
        : <CashAdvanceMemorandumEntryTable accountCode={accountCode} accountTitle={accountTitle} items={[line]} remarks={remarks} />}
    </div>
  );
}
