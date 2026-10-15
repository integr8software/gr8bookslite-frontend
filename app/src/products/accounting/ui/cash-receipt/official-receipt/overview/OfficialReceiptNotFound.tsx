import { OfficialReceiptHref } from "@/app/src/products/accounting/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import { ModuleNotFound } from "@/app/src/shared/ui/modules/screen-elements/ModuleNotFound";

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
