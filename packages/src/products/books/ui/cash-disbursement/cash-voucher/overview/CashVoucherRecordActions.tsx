import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  CashVoucherStatuses,
  getCashVoucherEditLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import {
  canApproveCashVoucherStatus,
  canCancelCashVoucherStatus,
  canDeleteDraftCashVoucherStatus,
  canDisapproveCashVoucherStatus,
  canEditCashVoucherStatus,
  canReturnToDraftCashVoucherStatus,
  canUndoDisapprovalCashVoucherStatus,
  getCashVoucherStatusDialogCopy,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherActionData";
import type {
  CashVoucherPreviewRow,
  CashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function CashVoucherRecordActions({
  hasApprovalSetup,
  row,
  onUpdateStatus,
  onDeleteRecord,
}: {
  hasApprovalSetup?: boolean;
  row: CashVoucherPreviewRow;
  onUpdateStatus: (row: CashVoucherPreviewRow, status: CashVoucherStatus, reason?: string) => void;
  onDeleteRecord?: (row: CashVoucherPreviewRow) => void;
}) {
  const [dialogAction, setDialogAction] = useState<"approve" | "disapprove" | "returnDraft" | "undoDisapproval" | "cancel" | "deleteDraft" | null>(null);
  const [reason, setReason] = useState("");
  const transactionId = row.transaction.id;
  const recordLabel = row.voucher?.voucherNo ?? row.transaction.transactionNo;
  const status = row.voucher?.status ?? row.transaction.status;
  const canEdit = row.voucher && canEditCashVoucherStatus(status);

  const statusDialogCopy = dialogAction
    ? getCashVoucherStatusDialogCopy(dialogAction, recordLabel, status)
    : null;

  const items: ModuleActionMenuItem[] = [];

  if (canApproveCashVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => setDialogAction("approve"),
    });
  }

  if (canDisapproveCashVoucherStatus(status) && Boolean(hasApprovalSetup)) {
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

  if (canReturnToDraftCashVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUndoDisapprovalCashVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelCashVoucherStatus(status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canDeleteDraftCashVoucherStatus(status) && onDeleteRecord) {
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
          href={getCashVoucherViewLink(transactionId)}
          icon={Eye}
          label={`View cash voucher ${recordLabel}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getCashVoucherEditLink(transactionId)}
            icon={Edit3}
            label={`Edit cash voucher ${recordLabel}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton
            disabled
            icon={Edit3}
            label={`Edit cash voucher ${recordLabel}`}
            title="Edit"
            variant="edit"
          />
        )}
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:h-9 [&>button]:w-9"
            items={items}
            label={`More actions for cash voucher ${recordLabel}`}
          />
        ) : null}
      </ModuleTableActions>
      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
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
              onUpdateStatus(row, CashVoucherStatuses.Posted);
            } else if (dialogAction === "disapprove") {
              onUpdateStatus(row, CashVoucherStatuses.Disapproved, reason.trim());
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(row, CashVoucherStatuses.Draft);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(row, CashVoucherStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(row, CashVoucherStatuses.Cancelled);
            }
            setDialogAction(null);
            setReason("");
          }}
        />
      ) : null}
    </>
  );
}
