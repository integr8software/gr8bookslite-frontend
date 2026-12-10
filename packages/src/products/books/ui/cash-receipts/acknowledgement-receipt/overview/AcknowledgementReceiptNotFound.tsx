import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function AcknowledgementReceiptNotFound() {
  return (
    <ModuleNotFound
      actionHref={AcknowledgementReceiptHref}
      actionLabel="Back to Acknowledgement Receipt"
      description="The acknowledgement receipt record may have been removed or is no longer available."
      title="Acknowledgement Receipt Not Found"
    />
  );
}
