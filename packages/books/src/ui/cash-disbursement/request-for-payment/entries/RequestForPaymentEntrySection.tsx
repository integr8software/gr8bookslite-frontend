import type { RequestForPaymentEntrySectionProps } from "@gr8books/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { RequestForPaymentDetailEntryTable } from "@gr8books/books/ui/cash-disbursement/request-for-payment/entries/RequestForPaymentDetailEntryTable";

export function RequestForPaymentEntrySection({
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: RequestForPaymentEntrySectionProps) {
  return (
    <RequestForPaymentDetailEntryTable
      page={page}
      onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
      onOpenSupplierDrawer={onOpenSupplierDrawer}
    />
  );
}
