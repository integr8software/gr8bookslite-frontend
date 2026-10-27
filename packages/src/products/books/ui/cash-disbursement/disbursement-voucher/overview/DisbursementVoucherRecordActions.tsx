import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  DisbursementVoucherStatuses,
  canApproveDisbursementVoucherStatus,
  canCancelDisbursementVoucherStatus,
  canDeleteDraftDisbursementVoucherStatus,
  canDisapproveDisbursementVoucherStatus,
  canEditDisbursementVoucherStatus,
  canReturnToDraftDisbursementVoucherStatus,
  canUndoDisapprovalDisbursementVoucherStatus,
  getDisbursementVoucherStatusDialogCopy,
  getDisbursementVoucherEditLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import type {
  DisbursementVoucherPreviewRow,
  DisbursementVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function DisbursementVoucherRecordActions({
  hasApprovalSetup,
  row,
  onUpdateStatus,
  onDeleteRecord,
}: {
  hasApprovalSetup?: boolean;
  row: DisbursementVoucherPreviewRow;
  onUpdateStatus: (row: DisbursementVoucherPreviewRow, status: DisbursementVoucherStatus, reason?: string) => void;
  onDeleteRecord?: (row: DisbursementVoucherPreviewRow) => void;
}) {
  const [dialogAction, setDialogAction] = useState<"approve" | "disapprove" | "returnDraft" | "undoDisapproval" | "cancel" | "deleteDraft" | null>(null);
  const [reason, setReason] = useState("");
  const transactionId = row.transaction.id;
  const recordLabel = row.voucher?.voucherNo ?? row.transaction.transactionNo;
  const status = row.voucher?.status ?? row.transaction.status;
  const canEdit = row.voucher && canEditDisbursementVoucherStatus(status);

  const statusDialogCopy = dialogAction === "returnDraft"
    ? {
        title: "Return Disbursement Voucher to Draft?",
        description: `This will return ${recordLabel} to Draft for editing and resubmission.`,
        confirmLabel: "Return to Draft",
        pendingLabel: "Returning to Draft...",
        iconTone: "undo" as const,
        tone: "question" as const,
      }
    : dialogAction === "deleteDraft"
      ? {
          title: "Delete Disbursement Voucher Draft?",
          description: `This will delete the draft ${recordLabel}.`,
          confirmLabel: "Delete Draft",
          pendingLabel: "Deleting Draft...",
          iconTone: "cancel" as const,
          tone: "danger" as const,
        }
      : dialogAction
        ? getDisbursementVoucherStatusDialogCopy(
            dialogAction === "approve"
              ? DisbursementVoucherStatuses.Posted
              : dialogAction === "disapprove"
                ? DisbursementVoucherStatuses.Disapproved
                : dialogAction === "undoDisapproval"
                  ? DisbursementVoucherStatuses.ForApproval
                  : DisbursementVoucherStatuses.Cancelled,
            recordLabel,
            status,
          )
        : null;

  const items: ModuleActionMenuItem[] = [];

  if (canApproveDisbursementVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => setDialogAction("approve"),
    });
  }

  if (canDisapproveDisbursementVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: ThumbsDown,
      label: "Disapprove",
      tone: "danger",
      onSelect: () => {
        setReason("");
        setDialogAction("disapprove");
      },
    });
  }

  if (canReturnToDraftDisbursementVoucherStatus(status)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUndoDisapprovalDisbursementVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelDisbursementVoucherStatus(status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canDeleteDraftDisbursementVoucherStatus(status) && onDeleteRecord) {
    items.push({
      type: "button",
      icon: Trash2,
      label: "Delete Draft",
      tone: "danger",
      onSelect: () => setDialogAction("deleteDraft"),
    });
  }

  return (
    <>
      <ModuleTableActions className="!justify-center">
        <ModuleTableActionLink
          href={getDisbursementVoucherViewLink(transactionId)}
          icon={Eye}
          label={`View disbursement voucher ${recordLabel}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getDisbursementVoucherEditLink(transactionId)}
            icon={Edit3}
            label={`Edit disbursement voucher ${recordLabel}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton
            disabled
            icon={Edit3}
            label={`Edit disbursement voucher ${recordLabel}`}
            title="Edit"
            variant="edit"
          />
        )}
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:h-9 [&>button]:w-9"
            items={items}
            label={`More actions for disbursement voucher ${recordLabel}`}
          />
        ) : null}
      </ModuleTableActions>
      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          cancelLabel="Cancel"
          confirmLabel={statusDialogCopy.confirmLabel}
          iconTone={statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          isConfirmDisabled={dialogAction === "disapprove" && !reason.trim()}
          content={
            dialogAction === "disapprove" ? (
              <label className="block text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-darknavy/70">
                  Reason for Disapproval <span className="text-rose-500">*</span>
                </span>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for disapproval..."
                  rows={3}
                  className="mt-1.5 w-full rounded-md border border-darknavy/15 p-2.5 text-sm text-darknavy outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                />
              </label>
            ) : undefined
          }
          onCancel={() => {
            setDialogAction(null);
            setReason("");
          }}
          onConfirm={() => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord?.(row);
            } else if (dialogAction === "approve") {
              onUpdateStatus(row, DisbursementVoucherStatuses.Posted);
            } else if (dialogAction === "disapprove") {
              onUpdateStatus(row, DisbursementVoucherStatuses.Disapproved, reason.trim());
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(row, DisbursementVoucherStatuses.Draft);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(row, DisbursementVoucherStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(row, DisbursementVoucherStatuses.Cancelled);
            }
            setDialogAction(null);
            setReason("");
          }}
        />
      ) : null}
    </>
  );
}
