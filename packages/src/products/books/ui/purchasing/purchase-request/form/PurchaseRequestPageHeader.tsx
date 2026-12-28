import Link from "next/link";
import { ArrowLeft, FileText, Trash2 } from "lucide-react";
import {
  PurchaseRequestFormPageCopy,
  PurchaseRequestHref,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { PurchaseRequestCopySource } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestCopyFromData";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type {
  PurchaseRequestFormMode,
  PurchaseRequestFormValues,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

type PurchaseRequestFormHeaderProps = {
  canEdit?: boolean;
  existingRequestId?: string;
  isSubmitting?: boolean;
  mode: PurchaseRequestFormMode;
  values: PurchaseRequestFormValues;
  copyFromRecords: AppCopyFromRecord[];
  isCopyFromLoading?: boolean;
  onCopyFromOpen: () => void;
  onCopyFromSource: (recordIds: string[]) => void;
  onPreview: () => void;
  onSubmit: () => void;
  onSaveAsDraft: () => void;
  onDiscardDraft: () => void;
};

export function PurchaseRequestFormHeader({
  canEdit = true,
  copyFromRecords,
  isCopyFromLoading = false,
  onCopyFromOpen,
  existingRequestId,
  isSubmitting = false,
  mode,
  onCopyFromSource,
  onPreview,
  onSubmit,
  onSaveAsDraft,
  onDiscardDraft,
  values,
}: PurchaseRequestFormHeaderProps) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={getTitle(mode, values.transNo)}
      description={PurchaseRequestFormPageCopy[mode].description}
      eyebrow={
        <>
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Purchasing document
        </>
      }
      actions={
        <>
          {mode === "view" ? (
            <ModuleTransactionViewActions
              backHref={PurchaseRequestHref}
              onPreview={onPreview}
              editHref={canEdit ? `${PurchaseRequestHref}/edit/${existingRequestId ?? ""}` : undefined}
            >
              {values.status === "Draft" ? (
                <button type="button" onClick={onDiscardDraft} className={moduleHeaderActionClassNames.danger}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Discard Draft
                </button>
              ) : null}
            </ModuleTransactionViewActions>
          ) : (
            <>
              <Link href={PurchaseRequestHref} className={moduleHeaderActionClassNames.secondary}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              <ReportPreviewAction onPreview={onPreview} />
              {mode === "edit" && values.status === "Draft" ? (
                <button type="button" onClick={onDiscardDraft} className={moduleHeaderActionClassNames.danger}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Discard Draft
                </button>
              ) : null}
              <TransactionCopyFromDropdown
                isLoading={isCopyFromLoading}
                records={copyFromRecords}
                sources={[PurchaseRequestCopySource, "Material Plan", "Sales Order"]}
                targetLabel="request"
                onOpen={onCopyFromOpen}
                onApply={onCopyFromSource}
              />
              <ModuleActionButton
                disabled={isSubmitting}
                label={isSubmitting ? "Saving..." : "Save"}
                onAction={onSubmit}
                menuItems={[{ label: "Save as Draft", onSelect: onSaveAsDraft }]}
              />
            </>
          )}
        </>
      }
    />
  );
}

function getTitle(mode: PurchaseRequestFormMode, transNo: string) {
  if (mode === "add") return PurchaseRequestFormPageCopy.add.title;
  if (mode === "edit") return `${PurchaseRequestFormPageCopy.edit.title} | ${transNo}`;

  return `${PurchaseRequestFormPageCopy.view.title} | ${transNo}`;
}
