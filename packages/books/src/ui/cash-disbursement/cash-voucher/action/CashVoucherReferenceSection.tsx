import { useCashVoucherReferenceRows } from "@gr8books/books/hooks/cash-disbursement/cash-voucher/useCashVoucherReferenceRows";
import type { CashVoucherFormValues } from "@gr8books/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { ModuleReferenceTable } from "@gr8books/books/ui/transaction-screen/ModuleReferenceTable";

export function CashVoucherReferenceSection({ values }: { values: CashVoucherFormValues }) {
  const rows = useCashVoucherReferenceRows(values);
  return <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={rows} number={3} matchDataEntrySizing />;
}
