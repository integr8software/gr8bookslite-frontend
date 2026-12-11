import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/official-receipt/OfficialReceiptConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function OfficialReceiptNotFound() {
  return (
    <ModuleNotFound
      actionHref={OfficialReceiptHref}
      actionLabel="Back to Official Receipt"
      description="The official receipt record may have been removed or is no longer available."
      title="Official Receipt Not Found"
    />
  );
}
