import { useDisbursementVoucherReferenceRows } from "@/app/src/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherReferenceRows";
import type { DisbursementVoucherFormValues } from "@/app/src/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { ModuleReferenceTable } from "@/app/src/products/books/ui/transaction-screen/ModuleReferenceTable";

export function DisbursementVoucherReferenceSection({ values }: { values: DisbursementVoucherFormValues }) {
  const rows = useDisbursementVoucherReferenceRows(values);
  return <ModuleReferenceTable collapsible rows={rows} number={3} matchDataEntrySizing />;
}
