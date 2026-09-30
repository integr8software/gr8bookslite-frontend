import { useCashVoucherReferenceRows } from "@/app/src/hooks/modules/cash-disbursement/cash-voucher/useCashVoucherReferenceRows";
import type { CashVoucherFormValues } from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";
import { ModuleReferenceTable } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";

export function CashVoucherReferenceSection({ values }: { values: CashVoucherFormValues }) {
  const rows = useCashVoucherReferenceRows(values);
  return <ModuleReferenceTable collapsible rows={rows} number={3} matchDataEntrySizing />;
}
