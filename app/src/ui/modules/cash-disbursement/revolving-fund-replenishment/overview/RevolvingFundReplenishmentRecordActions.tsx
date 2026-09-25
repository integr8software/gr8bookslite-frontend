"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  RevolvingFundReplenishmentStatuses,
  canEditRevolvingFundReplenishment,
  getRevolvingFundReplenishmentEditLink,
  getRevolvingFundReplenishmentViewLink,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentRecord,
  RevolvingFundReplenishmentStatus,
  RevolvingFundReplenishmentUpdateStatusHandler,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/ui/shared/module/module-table/ModuleTableActions";

export function RevolvingFundReplenishmentRecordActions({
  hasApprovalSetup,
  onUpdateStatus,
  record,
}: {
  hasApprovalSetup: boolean;
  onUpdateStatus: RevolvingFundReplenishmentUpdateStatusHandler;
  record: RevolvingFundReplenishmentRecord;
}) {
  const [status, setStatus] = useState<RevolvingFundReplenishmentStatus | null>(null);
  const [undoAction, setUndoAction] = useState<"Undo Approved" | "Undo Disapproved" | "Return to Draft" | null>(null);
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<RevolvingFundReplenishmentStatus | null>(null);
  const isPosted = record.status === RevolvingFundReplenishmentStatuses.Saved;
  const isDisapproved = record.status === RevolvingFundReplenishmentStatuses.Disapproved;
  const isCancelled = record.status === RevolvingFundReplenishmentStatuses.Cancelled;
  const canEdit = canEditRevolvingFundReplenishment(record.status);
  const approvalItems: ModuleActionMenuItem[] = hasApprovalSetup ? [{
      type: "button",
      icon: isPosted ? Undo2 : ThumbsUp,
      label: isPosted ? "Undo Approved" : "Approve",
      disabled: record.status !== RevolvingFundReplenishmentStatuses.ForApproval && !isPosted,
      onSelect: () => {
        setUndoAction(isPosted ? "Undo Approved" : null);
        setStatus(isPosted ? RevolvingFundReplenishmentStatuses.ForApproval : RevolvingFundReplenishmentStatuses.Saved);
      },
    }, {
      type: "button",
      icon: ThumbsDown,
      label: "Disapprove",
      disabled: record.status !== RevolvingFundReplenishmentStatuses.ForApproval,
      tone: "danger",
      onSelect: () => { setUndoAction(null); setStatus(RevolvingFundReplenishmentStatuses.Disapproved); },
    }] : [];
  const undoDisapprovedItems: ModuleActionMenuItem[] = hasApprovalSetup && isDisapproved ? [{
    type: "button", icon: Undo2, label: "Undo Disapproved",
    onSelect: () => { setUndoAction("Undo Disapproved"); setStatus(RevolvingFundReplenishmentStatuses.ForApproval); },
  }] : [];
  const returnToDraftItems: ModuleActionMenuItem[] = record.status === RevolvingFundReplenishmentStatuses.ForApproval || (isPosted && !hasApprovalSetup) ? [{
    type: "button", icon: Undo2, label: "Return to Draft",
    onSelect: () => { setUndoAction("Return to Draft"); setStatus(RevolvingFundReplenishmentStatuses.Draft); },
  }] : [];
  const cancelItems: ModuleActionMenuItem[] = isCancelled
    ? statusBeforeCancellation
      ? [{ type: "button", icon: Undo2, label: "Uncancelled", onSelect: () => setStatus(statusBeforeCancellation) }]
      : hasApprovalSetup
        ? [
            { type: "button", icon: Undo2, label: "Uncancel to Draft", onSelect: () => setStatus(RevolvingFundReplenishmentStatuses.Draft) },
            { type: "button", icon: Undo2, label: "Uncancel to For Approval", onSelect: () => setStatus(RevolvingFundReplenishmentStatuses.ForApproval) },
          ]
        : [{ type: "button", icon: Undo2, label: "Uncancelled", onSelect: () => setStatus(RevolvingFundReplenishmentStatuses.Saved) }]
    : [{
      type: "button",
      icon: Ban, label: "Cancel",
      disabled: hasApprovalSetup && (isPosted || isDisapproved),
      tone: "danger",
      onSelect: () => { setStatusBeforeCancellation(record.status); setUndoAction(null); setStatus(RevolvingFundReplenishmentStatuses.Cancelled); },
    }];
  const items: ModuleActionMenuItem[] = [...approvalItems, ...undoDisapprovedItems, ...returnToDraftItems, ...cancelItems];
  const isUndo = undoAction !== null;
  const isUncancel = isCancelled && status !== null && status !== RevolvingFundReplenishmentStatuses.Cancelled;
  return (
    <>
      <ModuleTableActions className="w-full !justify-center">
        <ModuleTableActionLink
          href={getRevolvingFundReplenishmentViewLink(record.id)}
          icon={Eye}
          label={`View revolving fund replenishment ${record.transactionNo}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getRevolvingFundReplenishmentEditLink(record.id)}
            icon={Edit3}
            label={`Edit revolving fund replenishment ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton
            disabled
            icon={Edit3}
            label={`Edit revolving fund replenishment ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        )}
        <ModuleActionMenu
          className="[&>button]:h-9 [&>button]:w-9"
          items={items}
          label={`More actions for revolving fund replenishment ${record.transactionNo}`}
        />
      </ModuleTableActions>
      {status ? (
        <AppDialog
          isOpen
          title={isUndo ? `${undoAction}?` : isUncancel ? "Uncancel Revolving Fund Replenishment?" : status === RevolvingFundReplenishmentStatuses.Saved ? "Approve Revolving Fund Replenishment?" : `Mark as ${status}?`}
          description={isUndo ? `This will return ${record.transactionNo} to ${status}.` : isUncancel ? `This will restore ${record.transactionNo} to ${status?.toLowerCase()}.` : status === RevolvingFundReplenishmentStatuses.Saved ? `This will approve ${record.transactionNo} and update its status to Saved.` : `This will update ${record.transactionNo} to ${status}.`}
          confirmLabel={isUndo ? undoAction : isUncancel ? "Uncancelled" : status === RevolvingFundReplenishmentStatuses.Saved ? "Approve Replenishment" : `Mark as ${status}`}
          cancelLabel="Keep Current Status"
          tone={status === RevolvingFundReplenishmentStatuses.Saved ? "success" : status === RevolvingFundReplenishmentStatuses.Cancelled ? "warning" : "question"}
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
