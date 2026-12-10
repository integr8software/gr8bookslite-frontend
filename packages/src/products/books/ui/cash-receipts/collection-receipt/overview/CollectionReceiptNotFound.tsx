import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function CollectionReceiptNotFound() {
  return (
    <ModuleNotFound
      actionHref={CollectionReceiptHref}
      actionLabel="Back to Collection Receipt"
      description="The collection receipt record may have been removed or is no longer available."
      title="Collection Receipt Not Found"
    />
  );
}
