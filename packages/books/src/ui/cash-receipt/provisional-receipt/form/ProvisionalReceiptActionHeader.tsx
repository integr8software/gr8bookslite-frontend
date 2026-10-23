import Link from "next/link";
import { ArrowLeft, Edit3, Save, X } from "lucide-react";
import {
  ProvisionalReceiptCopyFromRecords,
  ProvisionalReceiptCopySources,
} from "@gr8books/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import type {
  ProvisionalReceiptActionMode,
  ProvisionalReceiptCopyFromRecord,
  ProvisionalReceiptFormValues,
} from "@gr8books/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

type ProvisionalReceiptActionHeaderProps = {
  baseHref: string;
  copyFromRecords?: ProvisionalReceiptCopyFromRecord[];
  copyFromSources?: string[];
  mode: ProvisionalReceiptActionMode;
  recordId?: string;
  receiptLabel?: string;
  values: ProvisionalReceiptFormValues;
  onCopyFrom: (recordIds: string[]) => void;
  onPreview: () => void;
  onSubmit: () => void;
};

export function ProvisionalReceiptActionHeader({
  baseHref,
  copyFromRecords = ProvisionalReceiptCopyFromRecords,
  copyFromSources = ProvisionalReceiptCopySources,
  mode,
  onCopyFrom,
  onPreview,
  onSubmit,
  recordId,
  receiptLabel = "Provisional Receipt",
  values,
}: ProvisionalReceiptActionHeaderProps) {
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
          ? `Review this ${receiptLabel.toLowerCase()}, its collection details, and accounting entries.`
          : `Enter customer and collection details for this ${receiptLabel.toLowerCase()}, then review the accounting entries.`
      }
      actionsClassName="items-center gap-1"
      actions={
        <>
          <Link href={baseHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
          <ReportPreviewAction onPreview={onPreview} />
          {mode === "view" && recordId && values.status === "Draft" ? (
            <Link href={`${baseHref}/edit/${recordId}`} className={moduleHeaderActionClassNames.primary}>
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              Edit
            </Link>
          ) : null}
          {mode === "view" ? null : (
            <>
              <Link href={baseHref} className={moduleHeaderActionClassNames.secondary}>
                <X className="h-4 w-4" aria-hidden="true" />
                Cancel
              </Link>
              <TransactionCopyFromDropdown records={copyFromRecords} sources={copyFromSources} onApply={onCopyFrom} />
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
