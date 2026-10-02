"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  PettyCashReplenishmentStatuses,
  canEditPettyCashReplenishment,
  getPettyCashReplenishmentEditLink,
  getPettyCashReplenishmentStatusDialogCopy,
  getPettyCashReplenishmentViewLink,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentConfirmationAction,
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
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  hasApprovalSetup: boolean;
  onUpdateStatus: PettyCashReplenishmentUpdateStatusHandler;
  onDeleteRecord: (record: PettyCashReplenishmentRecord) => void;
  record: PettyCashReplenishmentRecord;
}) {
  const [status, setStatus] = useState<PettyCashReplenishmentStatus | null>(null);
  const [isDeleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
  const [undoAction, setUndoAction] = useState<"Return to Draft" | null>(null);
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<PettyCashReplenishmentStatus | null>(null);
  const isSaved = record.status === PettyCashReplenishmentStatuses.Saved;
  const isDisapproved = record.status === PettyCashReplenishmentStatuses.Disapproved;
  const isCancelled = record.status === PettyCashReplenishmentStatuses.Cancelled;
  const canEdit = canEditPettyCashReplenishment(record.status);

  const dialogAction = (() => {
    if (undoAction === "Return to Draft") return "returnDraft";
    if (isCancelled && status && status !== PettyCashReplenishmentStatuses.Cancelled) {
      return `uncancel${status.replaceAll(" ", "")}` as PettyCashReplenishmentConfirmationAction;
    }
    if (status === PettyCashReplenishmentStatuses.Saved && record.status === PettyCashReplenishmentStatuses.ForApproval) return "approve";
    if (status === PettyCashReplenishmentStatuses.Disapproved && record.status === PettyCashReplenishmentStatuses.ForApproval) return "disapprove";
    if (status === PettyCashReplenishmentStatuses.Draft) return "returnDraft";
    if (status === PettyCashReplenishmentStatuses.Cancelled) return "cancel";
    return null;
  })();

  const statusDialogCopy =
    status && dialogAction
      ? getPettyCashReplenishmentStatusDialogCopy(
          dialogAction as Exclude<PettyCashReplenishmentConfirmationAction, "save" | "draft">,
          record.transactionNo,
          isCancelled ? status : undefined,
        )
      : null;

  const approvalItems: ModuleActionMenuItem[] =
    hasApprovalSetup && record.status === PettyCashReplenishmentStatuses.ForApproval
      ? [
          {
            type: "button",
            icon: ThumbsUp,
            label: "Approve",
            disabled: false,
            onSelect: () => {
              setUndoAction(null);
              setStatus(PettyCashReplenishmentStatuses.Saved);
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
              setStatus(PettyCashReplenishmentStatuses.Disapproved);
            },
          },
        ]
      : [];

  const returnToDraftItems: ModuleActionMenuItem[] =
    record.status === PettyCashReplenishmentStatuses.ForApproval || record.status === PettyCashReplenishmentStatuses.Disapproved
      ? [
          {
            type: "button",
            icon: Undo2,
            label: "Return to Draft",
            onSelect: () => {
              setUndoAction("Return to Draft");
              setStatus(PettyCashReplenishmentStatuses.Draft);
            },
          },
        ]
      : [];

  const cancelItems: ModuleActionMenuItem[] =
    record.status === PettyCashReplenishmentStatuses.ForApproval || record.status === PettyCashReplenishmentStatuses.Disapproved
      ? [{ type: "button", icon: Ban, label: "Cancel", tone: "danger", onSelect: () => setStatus(PettyCashReplenishmentStatuses.Cancelled) }]
      : [];
  const deleteItems: ModuleActionMenuItem[] = record.status === PettyCashReplenishmentStatuses.Draft
    ? [{ type: "button", icon: Trash2, label: "Delete Draft", tone: "danger", onSelect: () => setDeleteConfirmationOpen(true) }]
    : [];
  const items: ModuleActionMenuItem[] = [...approvalItems, ...returnToDraftItems, ...cancelItems, ...deleteItems];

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
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:h-9 [&>button]:w-9"
            items={items}
            label={`More actions for petty cash replenishment ${record.transactionNo}`}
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
            if (isCancelled && status !== PettyCashReplenishmentStatuses.Cancelled) {
              setStatusBeforeCancellation(null);
            }
            setStatus(null);
          }}
        />
      ) : null}
      <AppDialog
        isOpen={isDeleteConfirmationOpen}
        title="Delete Petty Cash Replenishment Draft?"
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
