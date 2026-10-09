import Link from "next/link";
import { Save, X } from "lucide-react";
import {
  CollectionReceiptCopyFromRecords,
  CollectionReceiptCopySources,
} from "@/app/src/data/modules/cash-receipt/collection-receipt/CollectionReceiptData";
import type {
  CollectionReceiptActionMode,
  CollectionReceiptCopyFromRecord,
  CollectionReceiptFormValues,
} from "@/app/src/types/modules/cash-receipt/collection-receipt/CollectionReceiptTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { ReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { ModuleTransactionViewActions } from "@/app/src/ui/shared/module/transaction-layout/ModuleTransactionViewActions";

type CollectionReceiptActionHeaderProps = {
  baseHref: string;
  copyFromRecords?: CollectionReceiptCopyFromRecord[];
  copyFromSources?: string[];
  mode: CollectionReceiptActionMode;
  recordId?: string;
  receiptLabel?: string;
  values: CollectionReceiptFormValues;
  onCopyFrom: (recordIds: string[]) => void;
  onPreview: () => void;
  onSubmit: () => void;
};

export function CollectionReceiptActionHeader({
  baseHref,
  copyFromRecords = CollectionReceiptCopyFromRecords,
  copyFromSources = CollectionReceiptCopySources,
  mode,
  onCopyFrom,
  onPreview,
  onSubmit,
  recordId,
  receiptLabel = "Collection Receipt",
  values,
}: CollectionReceiptActionHeaderProps) {
  const title =
    mode === "view"
      ? `View ${receiptLabel} | ${values.receiptNo}`
      : mode === "edit"
        ? `Edit ${receiptLabel} | ${values.receiptNo}`
        : `Add ${receiptLabel}`;

  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      eyebrow={values.referenceNo || receiptLabel}
      title={title}
      description={
        mode === "view"
          ? "Review receipt details, payment information, and accounting entries."
          : "Complete the receipt header and accounting entries on one page before saving."
      }
      actionsClassName="items-center gap-1"
      actions={
        <>
          {mode === "view" ? (
            <ModuleTransactionViewActions
              backHref={baseHref}
              onPreview={onPreview}
              editHref={recordId && values.status === "Draft" ? `${baseHref}/edit/${recordId}` : undefined}
            />
          ) : (
            <>
              <Link href={baseHref} className={moduleHeaderActionClassNames.secondary}>
                <X className="h-4 w-4" aria-hidden="true" />
                Cancel
              </Link>
              <ReportPreviewAction onPreview={onPreview} />
              <AppCopyFromDropdown records={copyFromRecords} sources={copyFromSources} onApply={onCopyFrom} />
              <button type="button" onClick={onSubmit} className={moduleHeaderActionClassNames.primary}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Save
              </button>
            </>
          )}
        </>
      }
    />
  );
}
