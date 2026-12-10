import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleDraftDiscardAction } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleDraftDiscardAction";
import {
  OfficialReceiptCopyFromRecords,
  OfficialReceiptCopySources,
} from "@gr8books/frontend/products/books/data/cash-receipts/official-receipt/OfficialReceiptData";
import type {
  OfficialReceiptActionMode,
  OfficialReceiptCopyFromRecord,
  OfficialReceiptFormValues,
} from "@gr8books/frontend/products/books/types/cash-receipts/official-receipt/OfficialReceiptTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

type OfficialReceiptActionHeaderProps = {
  baseHref: string;
  copyFromRecords?: OfficialReceiptCopyFromRecord[];
  copyFromSources?: string[];
  isCopyFromLoading?: boolean;
  onCopyFromSourceOpen?: (source: string) => Promise<void> | void;
  mode: OfficialReceiptActionMode;
  hasDiscardableChanges: boolean;
  isSubmitting: boolean;
  recordId?: string;
  receiptLabel?: string;
  values: OfficialReceiptFormValues;
  onCopyFrom: (recordIds: string[]) => void;
  onBack: () => void;
  onDiscard: () => void;
  onPreview: () => void;
  onSubmit: () => void;
  onSaveDraft: () => void;
};

export function OfficialReceiptActionHeader({
  baseHref,
  copyFromRecords = OfficialReceiptCopyFromRecords,
  copyFromSources = OfficialReceiptCopySources,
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
  receiptLabel = "Official Receipt",
  values,
}: OfficialReceiptActionHeaderProps) {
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
          {mode === "view" ? (
            <ModuleTransactionViewActions
              backHref={baseHref}
              onBack={onBack}
              onPreview={onPreview}
              editHref={recordId && values.status === "Draft" ? `${baseHref}/edit/${recordId}` : undefined}
            />
          ) : (
            <>
              <Link href={baseHref} className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              <ModuleDraftDiscardAction hasChanges={hasDiscardableChanges} href={baseHref} mode={mode} onDiscard={onDiscard} />
              <ReportPreviewAction onPreview={onPreview} />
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
