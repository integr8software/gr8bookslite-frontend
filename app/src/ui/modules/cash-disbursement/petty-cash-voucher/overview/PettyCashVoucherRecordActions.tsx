"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  PettyCashVoucherStatuses,
  getPettyCashVoucherEditLink,
  getPettyCashVoucherViewLink,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import {
  canEditPettyCashVoucher,
  getPettyCashVoucherStatusDialogCopy,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type {
  PettyCashVoucherRecord,
  PettyCashVoucherStatus,
  PettyCashVoucherUpdateStatusHandler,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/ui/shared/module/module-table/ModuleTableActions";

export function PettyCashVoucherRecordActions({
  hasApprovalSetup,
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  onUpdateStatus: PettyCashVoucherUpdateStatusHandler;
  onDeleteRecord: (record: PettyCashVoucherRecord) => void;
  hasApprovalSetup: boolean;
  record: PettyCashVoucherRecord;
}) {
  const [status, setStatus] = useState<PettyCashVoucherStatus | null>(null);
  const [isDeleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
  const [undoAction, setUndoAction] = useState<"Return to Draft" | null>(null);
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<PettyCashVoucherStatus | null>(null);
  const isSaved = record.status === PettyCashVoucherStatuses.Saved;
  const isDisapproved = record.status === PettyCashVoucherStatuses.Disapproved;
  const isCancelled = record.status === PettyCashVoucherStatuses.Cancelled;
  const canEdit = canEditPettyCashVoucher(record.status);
  const dialogAction = (() => {
    if (undoAction === "Return to Draft") return "returnDraft";
    if (isCancelled && status && status !== PettyCashVoucherStatuses.Cancelled) {
      return `uncancel${status.replaceAll(" ", "")}` as "uncancelDraft" | "uncancelForApproval" | "uncancelSaved" | "uncancelDisapproved";
    }
    if (status === PettyCashVoucherStatuses.Saved && record.status === PettyCashVoucherStatuses.ForApproval) return "approve";
    if (status === PettyCashVoucherStatuses.Disapproved && record.status === PettyCashVoucherStatuses.ForApproval) return "disapprove";
    if (status === PettyCashVoucherStatuses.Draft) return "returnDraft";
    if (status === PettyCashVoucherStatuses.Cancelled) return "cancel";
    return null;
  })();
  const statusDialogCopy =
    status && dialogAction
      ? getPettyCashVoucherStatusDialogCopy(dialogAction, record.transactionNo, isCancelled ? status : undefined)
      : null;
  const approvalItems: ModuleActionMenuItem[] =
    hasApprovalSetup && record.status === PettyCashVoucherStatuses.ForApproval
      ? [
        {
          type: "button",
          icon: ThumbsUp,
          label: "Approve",
          disabled: false,
          onSelect: () => {
            setUndoAction(null);
            setStatus(PettyCashVoucherStatuses.Saved);
          },
        },
        {
          type: "button",
          icon: ThumbsDown,
          label: "Disapprove",
          disabled: false,
          tone: "danger",
          onSelect: () => {
            setUndoAction(null);
            setStatus(PettyCashVoucherStatuses.Disapproved);
          },
        },
        ]
      : [];
  const returnToDraftItems: ModuleActionMenuItem[] =
    record.status === PettyCashVoucherStatuses.ForApproval || record.status === PettyCashVoucherStatuses.Disapproved
      ? [
          {
            type: "button",
            icon: Undo2,
            label: "Return to Draft",
            onSelect: () => {
              setUndoAction("Return to Draft");
              setStatus(PettyCashVoucherStatuses.Draft);
            },
          },
        ]
      : [];
  const cancelItems: ModuleActionMenuItem[] =
    record.status === PettyCashVoucherStatuses.ForApproval || isDisapproved
      ? [
          {
            type: "button",
            icon: Ban,
            label: "Cancel",
            tone: "danger",
            onSelect: () => {
              setStatusBeforeCancellation(record.status);
              setStatus(PettyCashVoucherStatuses.Cancelled);
            },
          },
        ]
      : [];
  const deleteItems: ModuleActionMenuItem[] = record.status === PettyCashVoucherStatuses.Draft
    ? [{ type: "button", icon: Trash2, label: "Delete Draft", tone: "danger", onSelect: () => setDeleteConfirmationOpen(true) }]
    : [];
  const items: ModuleActionMenuItem[] = [...approvalItems, ...returnToDraftItems, ...cancelItems, ...deleteItems];

  return (
    <>
      <ModuleTableActions className="w-full !justify-center">
        <ModuleTableActionLink
          href={getPettyCashVoucherViewLink(record.id)}
          icon={Eye}
          label={`View petty cash voucher ${record.transactionNo}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getPettyCashVoucherEditLink(record.id)}
            icon={Edit3}
            label={`Edit petty cash voucher ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton
            disabled
            icon={Edit3}
            label={`Edit petty cash voucher ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        )}
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:h-9 [&>button]:w-9"
            items={items}
            label={`More actions for petty cash voucher ${record.transactionNo}`}
          />
        ) : null}
      </ModuleTableActions>
      {status ? (
        <AppDialog
          isOpen
          title={statusDialogCopy?.title ?? `Mark as ${status}?`}
          description={statusDialogCopy?.description ?? `This will update ${record.transactionNo} to ${status}.`}
          confirmLabel={statusDialogCopy?.confirmLabel ?? `Mark as ${status}`}
          cancelLabel="Keep Current Status"
          iconTone={statusDialogCopy?.iconTone}
          pendingLabel={statusDialogCopy?.pendingLabel}
          tone={statusDialogCopy?.tone ?? "default"}
          onCancel={() => {
            setStatus(null);
            setUndoAction(null);
          }}
          onConfirm={() => {
            onUpdateStatus(record, status);
            setUndoAction(null);
            if (isCancelled && status !== PettyCashVoucherStatuses.Cancelled) {
              setStatusBeforeCancellation(null);
            }
            setStatus(null);
          }}
        />
      ) : null}
      <AppDialog
        isOpen={isDeleteConfirmationOpen}
        title="Delete Petty Cash Voucher Draft?"
        description="This saved draft will be deleted and removed from the active draft list."
        confirmLabel="Delete Draft"
        cancelLabel="Keep Draft"
        tone="danger"
        onCancel={() => setDeleteConfirmationOpen(false)}
        onConfirm={() => {
          onDeleteRecord(record);
          setDeleteConfirmationOpen(false);
        }}
      />
    </>
  );
}
