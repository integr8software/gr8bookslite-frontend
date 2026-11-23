import Link from "next/link";
import { ArrowLeft, Ban, CheckCircle2, FileText, Trash2, XCircle } from "lucide-react";
import {
  PurchaseJournalFormPageCopy,
  PurchaseJournalHref,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-journal/PurchaseJournalConstants";
import type {
  PurchaseJournalFormMode,
  PurchaseJournalFormValues,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleTransactionViewActions } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionViewActions";

type PurchaseJournalFormHeaderProps = {
  existingRecordId?: string;
  isSubmitting?: boolean;
  mode: PurchaseJournalFormMode;
  values: PurchaseJournalFormValues;
  onApprove: () => void;
  onCancelJournal: () => void;
  onDisapprove: () => void;
  onDiscardDraft: () => void;
  onSaveAsDraft: () => void;
  onSubmit: () => void;
};

export function PurchaseJournalFormHeader({
  existingRecordId,
  isSubmitting = false,
  mode,
  values,
  onApprove,
  onCancelJournal,
  onDisapprove,
  onDiscardDraft,
  onSaveAsDraft,
  onSubmit,
}: PurchaseJournalFormHeaderProps) {
  const isEditable = values.status === "Draft" || values.status === "For Approval" || values.status === "Disapproved";

  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={getTitle(mode, values.transNo)}
      description={PurchaseJournalFormPageCopy[mode].description}
      eyebrow={
        <>
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Purchasing document
        </>
      }
      actions={
        mode === "view" ? (
          <ModuleTransactionViewActions
            backHref={PurchaseJournalHref}
            editHref={isEditable ? `${PurchaseJournalHref}/edit/${existingRecordId ?? ""}` : undefined}
          >
            {values.status === "Draft" ? (
              <button type="button" onClick={onDiscardDraft} className={moduleHeaderActionClassNames.danger}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Discard Draft
              </button>
            ) : null}
            {values.status === "For Approval" ? (
              <>
                <button type="button" onClick={onDisapprove} className={moduleHeaderActionClassNames.danger}>
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Disapprove
                </button>
                <button type="button" onClick={onApprove} className={moduleHeaderActionClassNames.secondary}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Approve &amp; Post
                </button>
              </>
            ) : null}
            {values.status === "Posted" ? (
              <button type="button" onClick={onCancelJournal} className={moduleHeaderActionClassNames.danger}>
                <Ban className="h-4 w-4" aria-hidden="true" />
                Cancel Journal
              </button>
            ) : null}
          </ModuleTransactionViewActions>
        ) : (
          <>
            <Link href={PurchaseJournalHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Link>
            {mode === "edit" && values.status === "Draft" ? (
              <button type="button" onClick={onDiscardDraft} className={moduleHeaderActionClassNames.danger}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Discard Draft
              </button>
            ) : null}
            <ModuleActionButton
              disabled={isSubmitting}
              label={isSubmitting ? "Saving..." : "Save"}
              onAction={onSubmit}
              menuItems={[{ label: "Save as Draft", onSelect: onSaveAsDraft }]}
            />
          </>
        )
      }
    />
  );
}

function getTitle(mode: PurchaseJournalFormMode, transNo: string) {
  if (mode === "add") return PurchaseJournalFormPageCopy.add.title;
  return `${PurchaseJournalFormPageCopy[mode].title} | ${transNo}`;
}
