import { AcknowledgementReceiptHref } from "@/app/src/products/accounting/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ModuleNotFound } from "@/app/src/shared/ui/modules/screen-elements/ModuleNotFound";

export function AcknowledgementReceiptNotFound() {
  return (
    <ModuleNotFound
      actionHref={AcknowledgementReceiptHref}
      actionLabel="Back to Collection Receipt"
      description="The acknowledgement receipt record may have been removed or is no longer available."
      title="Collection Receipt Not Found"
    />
  );
}
