"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  PettyCashReplenishmentStatuses,
  canEditPettyCashReplenishment,
  getPettyCashReplenishmentEditLink,
  getPettyCashReplenishmentViewLink,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentRecord,
  PettyCashReplenishmentStatus,
  PettyCashReplenishmentUpdateStatusHandler,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/ui/shared/module/module-table/ModuleTableActions";

export function PettyCashReplenishmentRecordActions({
  hasApprovalSetup,
  onUpdateStatus,
  record,
}: {
  hasApprovalSetup: boolean;
  onUpdateStatus: PettyCashReplenishmentUpdateStatusHandler;
  record: PettyCashReplenishmentRecord;
}) {
  const [status, setStatus] = useState<PettyCashReplenishmentStatus | null>(null);
  const [undoAction, setUndoAction] = useState<"Undo Approved" | "Undo Disapproved" | "Return to Draft" | null>(null);
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<PettyCashReplenishmentStatus | null>(null);
  const isPosted = record.status === PettyCashReplenishmentStatuses.Saved;
  const isDisapproved = record.status === PettyCashReplenishmentStatuses.Disapproved;
  const isCancelled = record.status === PettyCashReplenishmentStatuses.Cancelled;
  const canEdit = canEditPettyCashReplenishment(record.status);
  const approvalItems: ModuleActionMenuItem[] = hasApprovalSetup ? [{
      type: "button",
      icon: isPosted ? Undo2 : ThumbsUp,
      label: isPosted ? "Undo Approved" : "Approve",
      disabled: record.status !== PettyCashReplenishmentStatuses.ForApproval && !isPosted,
      onSelect: () => {
        setUndoAction(isPosted ? "Undo Approved" : null);
        setStatus(isPosted ? PettyCashReplenishmentStatuses.ForApproval : PettyCashReplenishmentStatuses.Saved);
      },
    }, {
      type: "button",
      icon: ThumbsDown,
      label: "Disapprove",
      disabled: record.status !== PettyCashReplenishmentStatuses.ForApproval,
      tone: "danger",
      onSelect: () => { setUndoAction(null); setStatus(PettyCashReplenishmentStatuses.Disapproved); },
    }] : [];
  const undoDisapprovedItems: ModuleActionMenuItem[] = hasApprovalSetup && isDisapproved ? [{
    type: "button", icon: Undo2, label: "Undo Disapproved",
    onSelect: () => { setUndoAction("Undo Disapproved"); setStatus(PettyCashReplenishmentStatuses.ForApproval); },
  }] : [];
  const returnToDraftItems: ModuleActionMenuItem[] = record.status === PettyCashReplenishmentStatuses.ForApproval || (isPosted && !hasApprovalSetup) ? [{
    type: "button", icon: Undo2, label: "Return to Draft",
    onSelect: () => { setUndoAction("Return to Draft"); setStatus(PettyCashReplenishmentStatuses.Draft); },
  }] : [];
  const cancelItems: ModuleActionMenuItem[] = isCancelled
    ? statusBeforeCancellation
      ? [{ type: "button", icon: Undo2, label: "Uncancelled", onSelect: () => setStatus(statusBeforeCancellation) }]
      : hasApprovalSetup
        ? [
            { type: "button", icon: Undo2, label: "Uncancel to Draft", onSelect: () => setStatus(PettyCashReplenishmentStatuses.Draft) },
            { type: "button", icon: Undo2, label: "Uncancel to For Approval", onSelect: () => setStatus(PettyCashReplenishmentStatuses.ForApproval) },
          ]
        : [{ type: "button", icon: Undo2, label: "Uncancelled", onSelect: () => setStatus(PettyCashReplenishmentStatuses.Saved) }]
    : [{
      type: "button",
      icon: Ban, label: "Cancel",
      disabled: hasApprovalSetup && (isPosted || isDisapproved),
      tone: "danger",
      onSelect: () => { setStatusBeforeCancellation(record.status); setUndoAction(null); setStatus(PettyCashReplenishmentStatuses.Cancelled); },
    }];
  const items: ModuleActionMenuItem[] = [...approvalItems, ...undoDisapprovedItems, ...returnToDraftItems, ...cancelItems];
  const isUndo = undoAction !== null;
  const isUncancel = isCancelled && status !== null && status !== PettyCashReplenishmentStatuses.Cancelled;
  return (
    <>
      <ModuleTableActions className="w-full !justify-center">
        <ModuleTableActionLink
          href={getPettyCashReplenishmentViewLink(record.id)}
          icon={Eye}
          label={`View petty cash replenishment ${record.transactionNo}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getPettyCashReplenishmentEditLink(record.id)}
            icon={Edit3}
            label={`Edit petty cash replenishment ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton
            disabled
            icon={Edit3}
            label={`Edit petty cash replenishment ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        )}
        <ModuleActionMenu
          className="[&>button]:h-9 [&>button]:w-9"
          items={items}
          label={`More actions for petty cash replenishment ${record.transactionNo}`}
        />
      </ModuleTableActions>
      {status ? (
        <AppDialog
          isOpen
          title={isUndo ? `${undoAction}?` : isUncancel ? "Uncancel Petty Cash Replenishment?" : status === PettyCashReplenishmentStatuses.Saved ? "Approve Petty Cash Replenishment?" : `Mark as ${status}?`}
          description={isUndo ? `This will return ${record.transactionNo} to ${status}.` : isUncancel ? `This will restore ${record.transactionNo} to ${status?.toLowerCase()}.` : status === PettyCashReplenishmentStatuses.Saved ? `This will approve ${record.transactionNo} and update its status to Saved.` : `This will update ${record.transactionNo} to ${status}.`}
          confirmLabel={isUndo ? undoAction : isUncancel ? "Uncancelled" : status === PettyCashReplenishmentStatuses.Saved ? "Approve Replenishment" : `Mark as ${status}`}
          cancelLabel="Keep Current Status"
          tone={status === PettyCashReplenishmentStatuses.Saved ? "success" : status === PettyCashReplenishmentStatuses.Cancelled ? "warning" : "question"}
          onCancel={() => { setStatus(null); setUndoAction(null); }}
          onConfirm={() => {
            onUpdateStatus(record, status);
            setStatus(null);
            setUndoAction(null);
          }}
        />
      ) : null}
    </>
  );
}
