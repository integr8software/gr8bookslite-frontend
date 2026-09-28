"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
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
  onUpdateStatus,
  record,
}: {
  onUpdateStatus: PettyCashVoucherUpdateStatusHandler;
  hasApprovalSetup: boolean;
  record: PettyCashVoucherRecord;
}) {
  const [status, setStatus] = useState<PettyCashVoucherStatus | null>(null);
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
    record.status === PettyCashVoucherStatuses.ForApproval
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
  const cancelItems: ModuleActionMenuItem[] = isCancelled
    ? statusBeforeCancellation
      ? [
          {
            type: "button",
            icon: Undo2,
            label: "Uncancelled",
            onSelect: () => setStatus(statusBeforeCancellation),
          },
        ]
      : hasApprovalSetup
        ? [
            { type: "button", icon: Undo2, label: "Uncancel to Draft", onSelect: () => setStatus(PettyCashVoucherStatuses.Draft) },
            {
              type: "button",
              icon: Undo2,
              label: "Uncancel to For Approval",
              onSelect: () => setStatus(PettyCashVoucherStatuses.ForApproval),
            },
          ]
        : [{ type: "button", icon: Undo2, label: "Uncancelled", onSelect: () => setStatus(PettyCashVoucherStatuses.Saved) }]
    : isSaved || (hasApprovalSetup && isDisapproved)
      ? []
      : [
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
        ];
  const items: ModuleActionMenuItem[] = [...approvalItems, ...returnToDraftItems, ...cancelItems];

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
    </>
  );
}
