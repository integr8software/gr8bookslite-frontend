"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  RevolvingFundStatuses,
  canApproveRevolvingFund,
  canCancelRevolvingFund,
  canDeleteDraftRevolvingFund,
  canDisapproveRevolvingFund,
  canEditRevolvingFund,
  canReturnToDraftRevolvingFund,
  canUndoApprovalRevolvingFund,
  canUndoDisapprovalRevolvingFund,
  getRevolvingFundEditLink,
  getRevolvingFundStatusDialogCopy,
  getRevolvingFundViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundRecord,
  RevolvingFundUpdateStatusHandler,
} from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function RevolvingFundRecordActions({
  hasApprovalSetup,
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  hasApprovalSetup?: boolean;
  onUpdateStatus: RevolvingFundUpdateStatusHandler;
  onDeleteRecord?: (record: RevolvingFundRecord) => void;
  record: RevolvingFundRecord;
}) {
  const [dialogAction, setDialogAction] = useState<
    "approve" | "disapprove" | "returnDraft" | "undoApproval" | "undoDisapproval" | "cancel" | "deleteDraft" | null
  >(null);
  const [reason, setReason] = useState("");
  const canEdit = canEditRevolvingFund(record.status);

  const statusDialogCopy = dialogAction
    ? getRevolvingFundStatusDialogCopy(dialogAction, record.transactionNo, record.status)
    : null;

  const items: ModuleActionMenuItem[] = [];

  if (canApproveRevolvingFund(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => setDialogAction("approve"),
    });
  }

  if (canDisapproveRevolvingFund(record.status) && Boolean(hasApprovalSetup)) {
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

  if (canReturnToDraftRevolvingFund(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUndoApprovalRevolvingFund(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => setDialogAction("undoApproval"),
    });
  }

  if (canUndoDisapprovalRevolvingFund(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelRevolvingFund(record.status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canDeleteDraftRevolvingFund(record.status) && onDeleteRecord) {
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
      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          confirmLabel={statusDialogCopy.confirmLabel}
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
              onDeleteRecord?.(record);
            } else if (dialogAction === "approve") {
              onUpdateStatus(record, RevolvingFundStatuses.Saved);
            } else if (dialogAction === "disapprove") {
              onUpdateStatus(record, RevolvingFundStatuses.Disapproved, reason.trim());
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(record, RevolvingFundStatuses.Draft);
            } else if (dialogAction === "undoApproval") {
              onUpdateStatus(record, RevolvingFundStatuses.ForApproval);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(record, RevolvingFundStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(record, RevolvingFundStatuses.Cancelled);
            }
            setDialogAction(null);
            setReason("");
          }}
        />
      ) : null}
    </>
  );
}
