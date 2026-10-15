import { CollectionReceiptHref } from "@/app/src/products/accounting/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { ModuleNotFound } from "@/app/src/shared/ui/modules/screen-elements/ModuleNotFound";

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
