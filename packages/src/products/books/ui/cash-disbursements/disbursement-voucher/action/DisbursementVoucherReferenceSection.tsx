import { useDisbursementVoucherReferenceRows } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherReferenceRows";
import type { DisbursementVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export function DisbursementVoucherReferenceSection({ values }: { values: DisbursementVoucherFormValues }) {
  const rows = useDisbursementVoucherReferenceRows(values);
  return <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={rows} number={3} matchDataEntrySizing />;
}
