import Link from "next/link";
import { Boxes, Save } from "lucide-react";
import {
  ReceivingReportActionCopy,
  ReceivingReportHref,
} from "@gr8books/frontend/products/books/constants/inventory/receiving-report/ReceivingReportConstants";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import type { ReceivingReportActionMode } from "@gr8books/frontend/products/books/types/inventory/receiving-report/ReceivingReportTypes";

export function ReceivingReportHeader({
  copyFromRecords,
  isReadonly,
  mode,
  onCopyFromPurchaseOrder,
  onPreview,
}: {
  copyFromRecords: AppCopyFromRecord[];
  isReadonly: boolean;
  mode: ReceivingReportActionMode;
  onCopyFromPurchaseOrder: (recordIds: string[]) => void;
  onPreview: () => void;
}) {
  const copy = ReceivingReportActionCopy[mode];

  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={copy.title}
      description={copy.description}
      className="gap-2"
      descriptionClassName="mt-1 text-xs leading-5"
      eyebrow={
        <>
          <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
          Inventory transaction
        </>
      }
      actions={
        <div className="flex flex-wrap gap-2">
          <Link href={ReceivingReportHref} className={moduleHeaderActionClassNames.secondary}>
            Back
          </Link>
          <ReportPreviewAction label="Preview" onPreview={onPreview} />
          {!isReadonly ? (
            <>
              <TransactionCopyFromDropdown
                records={copyFromRecords}
                sources={["Purchase Order"]}
                onApply={onCopyFromPurchaseOrder}
              />
              <button type="submit" className={moduleHeaderActionClassNames.primary}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save
              </button>
            </>
          ) : null}
        </div>
      }
    />
  );
}
