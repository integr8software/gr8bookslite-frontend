import { PackageSearch } from "lucide-react";
import { ReceivingReportHref } from "@gr8books/frontend/products/books/constants/inventory/receiving-report/ReceivingReportConstants";
import { ModuleNotFound } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleNotFound";

export function ReceivingReportNotFound() {
  return (
    <ModuleNotFound
      title="Receiving report not found"
      description="The receiving report may have been removed or the link is no longer valid."
      actionHref={ReceivingReportHref}
      actionLabel="Back to Receiving Reports"
      icon={<PackageSearch className="h-5 w-5" aria-hidden="true" />}
    />
  );
}
