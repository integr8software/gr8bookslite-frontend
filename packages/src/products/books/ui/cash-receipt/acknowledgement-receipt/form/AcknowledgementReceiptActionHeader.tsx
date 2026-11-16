import Link from "next/link";
import { ArrowLeft, Edit3 } from "lucide-react";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import {
  AcknowledgementReceiptCopyFromRecords,
  AcknowledgementReceiptCopySources,
} from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import type {
  AcknowledgementReceiptActionMode,
  AcknowledgementReceiptCopyFromRecord,
  AcknowledgementReceiptFormValues,
} from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

type AcknowledgementReceiptActionHeaderProps = {
  baseHref: string;
  copyFromRecords?: AcknowledgementReceiptCopyFromRecord[];
  copyFromSources?: string[];
  isCopyFromLoading?: boolean;
  onCopyFromSourceOpen?: (source: string) => Promise<void> | void;
  mode: AcknowledgementReceiptActionMode;
  hasDiscardableChanges: boolean;
  isSubmitting: boolean;
  recordId?: string;
  receiptLabel?: string;
  values: AcknowledgementReceiptFormValues;
  onCopyFrom: (recordIds: string[]) => void;
  onBack: () => void;
  onDiscard: () => void;
  onPreview: () => void;
  onSubmit: () => void;
  onSaveDraft: () => void;
};

export function AcknowledgementReceiptActionHeader({
  baseHref,
  copyFromRecords = AcknowledgementReceiptCopyFromRecords,
  copyFromSources = AcknowledgementReceiptCopySources,
  isCopyFromLoading = false,
  onCopyFromSourceOpen,
  mode,
  hasDiscardableChanges,
  isSubmitting,
  onBack,
  onCopyFrom,
  onDiscard,
  onPreview,
  onSubmit,
  onSaveDraft,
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
          <Link href={baseHref} className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
          {mode !== "view" ? <ModuleDraftDiscardAction hasChanges={hasDiscardableChanges} href={baseHref} mode={mode} onDiscard={onDiscard} /> : null}
          <ReportPreviewAction onPreview={onPreview} />
          {mode === "view" && recordId && values.status === "Draft" ? (
            <Link href={`${baseHref}/edit/${recordId}`} className={moduleHeaderActionClassNames.primary}>
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              Edit
            </Link>
          ) : null}
          {mode === "view" ? null : (
            <>
              <TransactionCopyFromDropdown records={copyFromRecords} sources={copyFromSources} isLoading={isCopyFromLoading} onApply={onCopyFrom} onSourceOpen={onCopyFromSourceOpen} />
              <ModuleActionButton
                disabled={isSubmitting}
                label={mode === "edit" ? "Update" : "Save"}
                onAction={onSubmit}
                menuItems={[{
                  label: mode === "edit" ? "Update As Draft" : "Save As Draft",
                  onSelect: onSaveDraft,
                }]}
              />
            </>
          )}
        </>
      }
    />
  );
}
