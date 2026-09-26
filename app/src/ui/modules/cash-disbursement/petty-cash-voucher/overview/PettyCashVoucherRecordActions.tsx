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
  const [undoAction, setUndoAction] = useState<"Undo Approved" | "Undo Disapproved" | "Return to Draft" | null>(null);
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<PettyCashVoucherStatus | null>(null);
  const isSaved = record.status === PettyCashVoucherStatuses.Saved;
  const isDisapproved = record.status === PettyCashVoucherStatuses.Disapproved;
  const isCancelled = record.status === PettyCashVoucherStatuses.Cancelled;
  const canEdit = canEditPettyCashVoucher(record.status);
  const dialogAction =
    undoAction === "Undo Approved"
      ? "undoApprove"
      : undoAction === "Undo Disapproved"
        ? "undoDisapprove"
        : undoAction === "Return to Draft"
          ? "returnDraft"
          : isCancelled && status && status !== PettyCashVoucherStatuses.Cancelled
            ? (`uncancel${status.replaceAll(" ", "")}` as "uncancelDraft" | "uncancelForApproval" | "uncancelSaved" | "uncancelDisapproved")
            : status === PettyCashVoucherStatuses.Saved
              ? "approve"
              : status === PettyCashVoucherStatuses.Disapproved
                ? "disapprove"
                : status === PettyCashVoucherStatuses.Draft
                  ? "returnDraft"
                  : status === PettyCashVoucherStatuses.Cancelled
                    ? "cancel"
                    : null;
  const statusDialogCopy =
    status && dialogAction
      ? getPettyCashVoucherStatusDialogCopy(dialogAction, record.transactionNo, isCancelled ? status : undefined)
      : null;
  const approvalItems: ModuleActionMenuItem[] = hasApprovalSetup
    ? [
        {
          type: "button",
          icon: isSaved ? Undo2 : ThumbsUp,
          label: isSaved ? "Undo Approved" : "Approve",
          disabled: record.status !== PettyCashVoucherStatuses.ForApproval && !isSaved,
          onSelect: () => {
            if (isSaved) {
              setUndoAction("Undo Approved");
              setStatus(PettyCashVoucherStatuses.ForApproval);
            } else {
              setUndoAction(null);
              setStatus(PettyCashVoucherStatuses.Saved);
            }
          },
        },
        {
          type: "button",
          icon: ThumbsDown,
          label: "Disapprove",
          disabled: record.status !== PettyCashVoucherStatuses.ForApproval,
          tone: "danger",
          onSelect: () => {
            setUndoAction(null);
            setStatus(PettyCashVoucherStatuses.Disapproved);
          },
        },
      ]
    : [];
  const undoDisapprovedItems: ModuleActionMenuItem[] =
    hasApprovalSetup && isDisapproved
      ? [
          {
            type: "button",
            icon: Undo2,
            label: "Undo Disapproved",
            onSelect: () => {
              setUndoAction("Undo Disapproved");
              setStatus(PettyCashVoucherStatuses.ForApproval);
            },
          },
        ]
      : [];
  const returnToDraftItems: ModuleActionMenuItem[] =
    record.status === PettyCashVoucherStatuses.ForApproval || (isSaved && !hasApprovalSetup)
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
    : [
        {
          type: "button",
          icon: Ban,
          label: "Cancel",
          disabled:
            hasApprovalSetup &&
            (record.status === PettyCashVoucherStatuses.Saved || record.status === PettyCashVoucherStatuses.Disapproved),
          tone: "danger",
          onSelect: () => {
            setStatusBeforeCancellation(record.status);
            setStatus(PettyCashVoucherStatuses.Cancelled);
          },
        },
      ];
  const items: ModuleActionMenuItem[] = [...approvalItems, ...undoDisapprovedItems, ...returnToDraftItems, ...cancelItems];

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
        <ModuleActionMenu
          className="[&>button]:h-9 [&>button]:w-9"
          items={items}
          label={`More actions for petty cash voucher ${record.transactionNo}`}
        />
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
