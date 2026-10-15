import { ProvisionalReceiptHref } from "@/app/src/products/accounting/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import { ModuleNotFound } from "@/app/src/shared/ui/modules/screen-elements/ModuleNotFound";

export function ProvisionalReceiptNotFound() {
  return (
    <ModuleNotFound
      actionHref={ProvisionalReceiptHref}
      actionLabel="Back to Collection Receipt"
      description="The provisional receipt record may have been removed or is no longer available."
      title="Collection Receipt Not Found"
    />
  );
}
