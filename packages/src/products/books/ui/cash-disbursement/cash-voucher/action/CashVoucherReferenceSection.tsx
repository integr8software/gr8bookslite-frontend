import { useCashVoucherReferenceRows } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherReferenceRows";
import type { CashVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export function CashVoucherReferenceSection({ values }: { values: CashVoucherFormValues }) {
  const rows = useCashVoucherReferenceRows(values);
  return <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={rows} number={3} matchDataEntrySizing />;
}
