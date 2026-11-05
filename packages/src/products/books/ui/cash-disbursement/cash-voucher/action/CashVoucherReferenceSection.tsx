import { useCashVoucherReferenceRows } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherReferenceRows";
import type { CashVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { CashAdvanceLinkedReferenceTable as ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashAdvanceLinkedReferenceTable";

export function CashVoucherReferenceSection({ values, recordId }: { values: CashVoucherFormValues; recordId?: string }) {
  const rows = useCashVoucherReferenceRows(values);
  return <ModuleReferenceTable sourceDocument={{ type: "CV", id: recordId }} referenceText={values.voucherReferenceNo} currentDocumentNo={values.voucherNo} rowNumberColumnWidth={48} collapsible rows={rows} number={3} matchDataEntrySizing />;
}
