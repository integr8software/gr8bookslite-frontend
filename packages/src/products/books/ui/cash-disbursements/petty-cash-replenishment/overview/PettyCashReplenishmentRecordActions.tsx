"use client";

import { useState } from "react";
import { Ban, Edit3, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  PettyCashReplenishmentStatuses,
  canApprovePettyCashReplenishment,
  canCancelPettyCashReplenishment,
  canDeleteDraftPettyCashReplenishment,
  canDisapprovePettyCashReplenishment,
  canEditPettyCashReplenishment,
  canReturnToDraftPettyCashReplenishment,
  canUncancelPettyCashReplenishment,
  canUndoApprovalPettyCashReplenishment,
  canUndoDisapprovalPettyCashReplenishment,
  getPettyCashReplenishmentEditLink,
  getPettyCashReplenishmentStatusDialogCopy,
  getPettyCashReplenishmentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentRecord,
  PettyCashReplenishmentUpdateStatusHandler,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { usePettyCashReplenishmentOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursements/petty-cash-replenishment/usePettyCashReplenishmentOverviewApproval";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function PettyCashReplenishmentRecordActions({
  hasApprovalSetup,
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  hasApprovalSetup?: boolean;
  onUpdateStatus: PettyCashReplenishmentUpdateStatusHandler;
  onDeleteRecord?: (record: PettyCashReplenishmentRecord) => void;
  record: PettyCashReplenishmentRecord;
}) {
  const [dialogAction, setDialogAction] = useState<
    "approve" | "disapprove" | "returnDraft" | "uncancel" | "undoApproval" | "undoDisapproval" | "cancel" | "deleteDraft" | null
  >(null);
  const [reason, setReason] = useState("");
  const canEdit = canEditPettyCashReplenishment(record.status);
  const approval = usePettyCashReplenishmentOverviewApproval({
    enabled: hasApprovalSetup,
    referenceId: record.id,
    referenceNo: record.transactionNo,
  });

  const statusDialogCopy = dialogAction
    ? getPettyCashReplenishmentStatusDialogCopy(dialogAction, record.transactionNo, record.status)
    : null;

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getPettyCashReplenishmentEditLink(record.id) }]
    : [];

  if (canApprovePettyCashReplenishment(record.status) && approval.canDecide) {
    items.push({
      type: "button",
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => setDialogAction("approve"),
    });
  }

  if (canDisapprovePettyCashReplenishment(record.status) && approval.canDecide) {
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

  if (canReturnToDraftPettyCashReplenishment(record.status, hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUncancelPettyCashReplenishment(record.status, hasApprovalSetup)) {
    items.push({ type: "button", icon: Undo2, label: "Uncancel", onSelect: () => setDialogAction("uncancel") });
  }

  if (canUndoApprovalPettyCashReplenishment(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => setDialogAction("undoApproval"),
    });
  }

  if (canUndoDisapprovalPettyCashReplenishment(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelPettyCashReplenishment(record.status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canDeleteDraftPettyCashReplenishment(record.status) && onDeleteRecord) {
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
        <Link
          href={getPettyCashReplenishmentViewLink(record.id)}
          aria-label={`View petty cash replenishment ${record.transactionNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
            items={items}
            label={`More actions for petty cash replenishment ${record.transactionNo}`}
          />
        ) : null}
      </ModuleTableActions>
      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          title={dialogAction === "approve" ? record.transactionNo : statusDialogCopy.title}
          description={dialogAction === "approve" ? "Are you sure you want to approve this transaction?" : statusDialogCopy.description}
          iconTone={dialogAction === "approve" ? "approve" : undefined}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          confirmLabel={statusDialogCopy.confirmLabel}
          tone={statusDialogCopy.tone}
          isConfirmDisabled={dialogAction === "disapprove" && !reason.trim()}
          isPending={approval.isPending}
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
            ) : dialogAction === "approve" ? (
              <label className="block text-left">
                <span className="text-sm font-semibold text-darknavy">Remarks</span>
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Add remarks for this action"
                  rows={3}
                  className="mt-2 min-h-24 w-full rounded-md border border-darknavy/15 p-3 text-sm text-darknavy outline-none shadow-sm placeholder:text-darknavy/35 focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                />
              </label>
            ) : undefined
          }
          onCancel={() => {
            setDialogAction(null);
            setReason("");
          }}
          onConfirm={async () => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord?.(record);
            } else if (dialogAction === "approve") {
              if (!(await approval.decide("approve", reason))) return;
            } else if (dialogAction === "disapprove") {
              if (!(await approval.decide("disapprove", reason))) return;
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(record, PettyCashReplenishmentStatuses.Draft);
            } else if (dialogAction === "uncancel") {
              onUpdateStatus(record, PettyCashReplenishmentStatuses.Draft);
            } else if (dialogAction === "undoApproval") {
              onUpdateStatus(record, PettyCashReplenishmentStatuses.ForApproval);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(record, PettyCashReplenishmentStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(record, PettyCashReplenishmentStatuses.Cancelled);
            }
            setDialogAction(null);
            setReason("");
          }}
        />
      ) : null}
    </>
  );
}
