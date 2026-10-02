"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  RevolvingFundStatuses,
  canEditRevolvingFund,
  getRevolvingFundEditLink,
  getRevolvingFundStatusDialogCopy,
  getRevolvingFundViewLink,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundRecord,
  RevolvingFundStatus,
  RevolvingFundUpdateStatusHandler,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/ui/shared/module/module-table/ModuleTableActions";

export function RevolvingFundRecordActions({
  hasApprovalSetup,
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  onUpdateStatus: RevolvingFundUpdateStatusHandler;
  onDeleteRecord: (record: RevolvingFundRecord) => void;
  hasApprovalSetup: boolean;
  record: RevolvingFundRecord;
}) {
  const [status, setStatus] = useState<RevolvingFundStatus | null>(null);
  const [isDeleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
  const [undoAction, setUndoAction] = useState<"Return to Draft" | null>(null);
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<RevolvingFundStatus | null>(null);
  const isSaved = record.status === RevolvingFundStatuses.Saved;
  const isDisapproved = record.status === RevolvingFundStatuses.Disapproved;
  const isCancelled = record.status === RevolvingFundStatuses.Cancelled;
  const canEdit = canEditRevolvingFund(record.status);
  const dialogAction = (() => {
    if (undoAction === "Return to Draft") return "returnDraft";
    if (isCancelled && status && status !== RevolvingFundStatuses.Cancelled) {
      return `uncancel${status.replaceAll(" ", "")}` as "uncancelDraft" | "uncancelForApproval" | "uncancelSaved" | "uncancelDisapproved";
    }
    if (status === RevolvingFundStatuses.Saved && record.status === RevolvingFundStatuses.ForApproval) return "approve";
    if (status === RevolvingFundStatuses.Disapproved && record.status === RevolvingFundStatuses.ForApproval) return "disapprove";
    if (status === RevolvingFundStatuses.Draft) return "returnDraft";
    if (status === RevolvingFundStatuses.Cancelled) return "cancel";
    return null;
  })();
  const statusDialogCopy =
    status && dialogAction
      ? getRevolvingFundStatusDialogCopy(dialogAction, record.transactionNo, isCancelled ? status : undefined)
      : null;
  const approvalItems: ModuleActionMenuItem[] =
    hasApprovalSetup && record.status === RevolvingFundStatuses.ForApproval
      ? [
          {
            type: "button",
            icon: ThumbsUp,
            label: "Approve",
            disabled: false,
            onSelect: () => {
              setUndoAction(null);
              setStatus(RevolvingFundStatuses.Saved);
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
              setStatus(RevolvingFundStatuses.Disapproved);
            },
          },
        ]
      : [];
  const returnToDraftItems: ModuleActionMenuItem[] =
    record.status === RevolvingFundStatuses.ForApproval || record.status === RevolvingFundStatuses.Disapproved
      ? [
          {
            type: "button",
            icon: Undo2,
            label: "Return to Draft",
            onSelect: () => {
              setUndoAction("Return to Draft");
              setStatus(RevolvingFundStatuses.Draft);
            },
          },
        ]
      : [];
  const cancelItems: ModuleActionMenuItem[] =
    record.status === RevolvingFundStatuses.ForApproval || record.status === RevolvingFundStatuses.Disapproved
      ? [{ type: "button", icon: Ban, label: "Cancel", tone: "danger", onSelect: () => setStatus(RevolvingFundStatuses.Cancelled) }]
      : [];
  const deleteItems: ModuleActionMenuItem[] = record.status === RevolvingFundStatuses.Draft
    ? [{ type: "button", icon: Trash2, label: "Delete Draft", tone: "danger", onSelect: () => setDeleteConfirmationOpen(true) }]
    : [];
  const items: ModuleActionMenuItem[] = [...approvalItems, ...returnToDraftItems, ...cancelItems, ...deleteItems];

  return (
    <>
      <ModuleTableActions className="w-full !justify-center">
        <ModuleTableActionLink
          href={getRevolvingFundViewLink(record.id)}
          icon={Eye}
          label={`View revolving fund ${record.transactionNo}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getRevolvingFundEditLink(record.id)}
            icon={Edit3}
            label={`Edit revolving fund ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton
            disabled
            icon={Edit3}
            label={`Edit revolving fund ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        )}
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:h-9 [&>button]:w-9"
            items={items}
            label={`More actions for revolving fund ${record.transactionNo}`}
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
            if (isCancelled && status !== RevolvingFundStatuses.Cancelled) {
              setStatusBeforeCancellation(null);
            }
            setStatus(null);
          }}
        />
      ) : null}
      <AppDialog
        isOpen={isDeleteConfirmationOpen}
        title="Delete Revolving Fund Draft?"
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
