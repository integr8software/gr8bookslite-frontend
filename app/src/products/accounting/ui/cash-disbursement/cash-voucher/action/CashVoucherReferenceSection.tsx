import { useCashVoucherReferenceRows } from "@/app/src/products/accounting/hooks/cash-disbursement/cash-voucher/useCashVoucherReferenceRows";
import type { CashVoucherFormValues } from "@/app/src/products/accounting/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { ModuleReferenceTable } from "@/app/src/products/accounting/ui/transaction-screen/ModuleReferenceTable";

export function CashVoucherReferenceSection({ values }: { values: CashVoucherFormValues }) {
  const rows = useCashVoucherReferenceRows(values);
  return <ModuleReferenceTable collapsible rows={rows} number={3} matchDataEntrySizing />;
}
