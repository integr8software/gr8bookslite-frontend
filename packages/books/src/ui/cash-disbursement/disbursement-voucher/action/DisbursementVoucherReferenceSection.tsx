import { useDisbursementVoucherReferenceRows } from "@gr8books/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherReferenceRows";
import type { DisbursementVoucherFormValues } from "@gr8books/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { ModuleReferenceTable } from "@gr8books/books/ui/transaction-screen/ModuleReferenceTable";

export function DisbursementVoucherReferenceSection({ values }: { values: DisbursementVoucherFormValues }) {
  const rows = useDisbursementVoucherReferenceRows(values);
  return <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={rows} number={3} matchDataEntrySizing />;
}
