import { useCashVoucherReferenceRows } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherReferenceRows";
import type {
  CashVoucherFormValues,
  CashVoucherLinkedReferenceOptions,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import type { ComponentProps } from "react";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { useCashVoucherLinkedReferences } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherWorkflowSources";

export function CashVoucherReferenceSection({ values, recordId, number = 3 }: { values: CashVoucherFormValues; recordId?: string; number?: number }) {
  const rows = useCashVoucherReferenceRows(values);
  return <CashVoucherLinkedReferenceTable sourceDocument={{ type: "CV", id: recordId }} referenceText={values.voucherReferenceNo} currentDocumentNo={values.voucherNo} isReimbursement={values.referenceModule === "Cash Advance Reimbursement"} rowNumberColumnWidth={48} collapsible rows={rows} number={number} matchDataEntrySizing />;
}

function CashVoucherLinkedReferenceTable({
  referenceText,
  isReimbursement,
  sourceCashAdvanceNo,
  sourceDocument,
  receiptType,
  receiptId,
  currentDocumentNo,
  rows,
  emptyMessage = isReimbursement ? "No linked Journal Voucher." : "No linked Cash Advance references.",
  emptyState,
  ...props
}: ComponentProps<typeof ModuleReferenceTable> & Omit<CashVoucherLinkedReferenceOptions, "rows">) {
  const { mergedRows, isLoading, isError, hasLinkedRows, retry } = useCashVoucherLinkedReferences({
    referenceText,
    isReimbursement,
    sourceCashAdvanceNo,
    sourceDocument,
    receiptType,
    receiptId,
    currentDocumentNo,
    rows,
  });
  return (
    <>
      {isLoading ? (
        <p role="status" className="text-sm">
          Loading Cash Advance references...
        </p>
      ) : null}
      {isError ? (
        <p role="alert" className="text-sm">
          Could not load Cash Advance references.{" "}
          <button type="button" className="underline" onClick={retry}>
            Retry
          </button>
        </p>
      ) : null}
      {(!isLoading && !isError) || mergedRows.length > 0 ? (
        <ModuleReferenceTable
          {...props}
          emptyState={mergedRows.length === 0 ? (emptyState ?? <p role="status">{emptyMessage}</p>) : undefined}
          rows={mergedRows}
          showAmount={hasLinkedRows || props.showAmount}
        />
      ) : null}
    </>
  );
}
