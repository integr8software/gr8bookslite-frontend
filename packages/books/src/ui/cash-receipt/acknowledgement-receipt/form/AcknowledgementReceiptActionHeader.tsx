import Link from "next/link";
import { ArrowLeft, Edit3, Save, X } from "lucide-react";
import {
  AcknowledgementReceiptCopyFromRecords,
  AcknowledgementReceiptCopySources,
} from "@gr8books/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import type {
  AcknowledgementReceiptActionMode,
  AcknowledgementReceiptCopyFromRecord,
  AcknowledgementReceiptFormValues,
} from "@gr8books/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

type AcknowledgementReceiptActionHeaderProps = {
  baseHref: string;
  copyFromRecords?: AcknowledgementReceiptCopyFromRecord[];
  copyFromSources?: string[];
  mode: AcknowledgementReceiptActionMode;
  recordId?: string;
  receiptLabel?: string;
  values: AcknowledgementReceiptFormValues;
  onCopyFrom: (recordIds: string[]) => void;
  onPreview: () => void;
  onSubmit: () => void;
};

export function AcknowledgementReceiptActionHeader({
  baseHref,
  copyFromRecords = AcknowledgementReceiptCopyFromRecords,
  copyFromSources = AcknowledgementReceiptCopySources,
  mode,
  onCopyFrom,
  onPreview,
  onSubmit,
  recordId,
  receiptLabel = "Acknowledgement Receipt",
  values,
}: AcknowledgementReceiptActionHeaderProps) {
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
