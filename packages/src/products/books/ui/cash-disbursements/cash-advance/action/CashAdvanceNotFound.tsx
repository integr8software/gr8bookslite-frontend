import { FileX2 } from "lucide-react";
import { CashAdvanceLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function CashAdvanceNotFound() {
  return (
    <ModuleNotFound
      actionHref={CashAdvanceLink}
      actionLabel="Back to cash advances"
      icon={<FileX2 className="h-5 w-5" aria-hidden="true" />}
      title="Cash advance not found"
      description="The cash advance may have been removed or the link is no longer valid."
    />
  );
}
