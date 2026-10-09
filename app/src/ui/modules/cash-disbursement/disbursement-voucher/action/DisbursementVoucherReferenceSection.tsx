import { useDisbursementVoucherReferenceRows } from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucherReferenceRows";
import type { DisbursementVoucherFormValues } from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { ModuleReferenceTable } from "@/app/src/ui/shared/module/transaction-layout/ModuleReferenceTable";

export function DisbursementVoucherReferenceSection({ values }: { values: DisbursementVoucherFormValues }) {
  const rows = useDisbursementVoucherReferenceRows(values);
  return <ModuleReferenceTable collapsible rows={rows} number={3} matchDataEntrySizing />;
}
