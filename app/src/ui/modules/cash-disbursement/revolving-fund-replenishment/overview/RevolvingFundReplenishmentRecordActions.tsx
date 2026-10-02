"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  RevolvingFundReplenishmentStatuses,
  canEditRevolvingFundReplenishment,
  getRevolvingFundReplenishmentEditLink,
  getRevolvingFundReplenishmentStatusDialogCopy,
  getRevolvingFundReplenishmentViewLink,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentConfirmationAction,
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
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  hasApprovalSetup: boolean;
  onUpdateStatus: RevolvingFundReplenishmentUpdateStatusHandler;
  onDeleteRecord: (record: RevolvingFundReplenishmentRecord) => void;
  record: RevolvingFundReplenishmentRecord;
}) {
  const [status, setStatus] = useState<RevolvingFundReplenishmentStatus | null>(null);
  const [isDeleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
  const [undoAction, setUndoAction] = useState<"Return to Draft" | null>(null);
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<RevolvingFundReplenishmentStatus | null>(null);
  const isSaved = record.status === RevolvingFundReplenishmentStatuses.Saved;
  const isDisapproved = record.status === RevolvingFundReplenishmentStatuses.Disapproved;
  const isCancelled = record.status === RevolvingFundReplenishmentStatuses.Cancelled;
  const canEdit = canEditRevolvingFundReplenishment(record.status);

  const dialogAction = (() => {
    if (undoAction === "Return to Draft") return "returnDraft";
    if (isCancelled && status && status !== RevolvingFundReplenishmentStatuses.Cancelled) {
      return `uncancel${status.replaceAll(" ", "")}` as RevolvingFundReplenishmentConfirmationAction;
    }
    if (status === RevolvingFundReplenishmentStatuses.Saved && record.status === RevolvingFundReplenishmentStatuses.ForApproval) return "approve";
    if (status === RevolvingFundReplenishmentStatuses.Disapproved && record.status === RevolvingFundReplenishmentStatuses.ForApproval) return "disapprove";
    if (status === RevolvingFundReplenishmentStatuses.Draft) return "returnDraft";
    if (status === RevolvingFundReplenishmentStatuses.Cancelled) return "cancel";
    return null;
  })();

  const statusDialogCopy =
    status && dialogAction
      ? getRevolvingFundReplenishmentStatusDialogCopy(
          dialogAction as Exclude<RevolvingFundReplenishmentConfirmationAction, "save" | "draft">,
          record.transactionNo,
          isCancelled ? status : undefined,
        )
      : null;

  const approvalItems: ModuleActionMenuItem[] =
    hasApprovalSetup && record.status === RevolvingFundReplenishmentStatuses.ForApproval
      ? [
          {
            type: "button",
            icon: ThumbsUp,
            label: "Approve",
            disabled: false,
            onSelect: () => {
              setUndoAction(null);
              setStatus(RevolvingFundReplenishmentStatuses.Saved);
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
              setStatus(RevolvingFundReplenishmentStatuses.Disapproved);
            },
          },
        ]
      : [];

  const returnToDraftItems: ModuleActionMenuItem[] =
    record.status === RevolvingFundReplenishmentStatuses.ForApproval || record.status === RevolvingFundReplenishmentStatuses.Disapproved
      ? [
          {
            type: "button",
            icon: Undo2,
            label: "Return to Draft",
            onSelect: () => {
              setUndoAction("Return to Draft");
              setStatus(RevolvingFundReplenishmentStatuses.Draft);
            },
          },
        ]
      : [];

  const cancelItems: ModuleActionMenuItem[] =
    record.status === RevolvingFundReplenishmentStatuses.ForApproval || record.status === RevolvingFundReplenishmentStatuses.Disapproved
      ? [{ type: "button", icon: Ban, label: "Cancel", tone: "danger", onSelect: () => setStatus(RevolvingFundReplenishmentStatuses.Cancelled) }]
      : [];
  const deleteItems: ModuleActionMenuItem[] = record.status === RevolvingFundReplenishmentStatuses.Draft
    ? [{ type: "button", icon: Trash2, label: "Delete Draft", tone: "danger", onSelect: () => setDeleteConfirmationOpen(true) }]
    : [];
  const items: ModuleActionMenuItem[] = [...approvalItems, ...returnToDraftItems, ...cancelItems, ...deleteItems];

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
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:h-9 [&>button]:w-9"
            items={items}
            label={`More actions for revolving fund replenishment ${record.transactionNo}`}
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
            if (isCancelled && status !== RevolvingFundReplenishmentStatuses.Cancelled) {
              setStatusBeforeCancellation(null);
            }
            setStatus(null);
          }}
        />
      ) : null}
      <AppDialog
        isOpen={isDeleteConfirmationOpen}
        title="Delete Revolving Fund Replenishment Draft?"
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
