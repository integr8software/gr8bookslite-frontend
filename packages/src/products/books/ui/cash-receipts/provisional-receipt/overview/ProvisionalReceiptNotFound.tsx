import { ProvisionalReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/provisional-receipt/ProvisionalReceiptConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function ProvisionalReceiptNotFound() {
  return (
    <ModuleNotFound
      actionHref={ProvisionalReceiptHref}
      actionLabel="Back to Provisional Receipt"
      description="The provisional receipt record may have been removed or is no longer available."
      title="Provisional Receipt Not Found"
    />
  );
}
