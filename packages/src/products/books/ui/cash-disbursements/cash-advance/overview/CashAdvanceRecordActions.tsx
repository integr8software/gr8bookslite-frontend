"use client";

import { useState } from "react";
import { CashAdvanceApprovalTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceApprovalTable";
import { Ban, Edit3, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  CashAdvanceStatuses,
  canApproveCashAdvanceStatus,
  canCancelCashAdvanceStatus,
  canDeleteDraftCashAdvanceStatus,
  canDisapproveCashAdvanceStatus,
  canEditCashAdvanceStatus,
  canReturnToDraftCashAdvanceStatus,
  canUndoApprovalCashAdvanceStatus,
  canUndoDisapprovalCashAdvanceStatus,
  canUncancelCashAdvanceStatus,
  getCashAdvanceEditLink,
  getCashAdvanceStatusDialogCopy,
  getCashAdvanceViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import type { CashAdvanceRecord, CashAdvanceStatus } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { useCashAdvanceOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceOverviewApproval";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { useCashAdvanceClosure } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvance";

export function CashAdvanceRecordActions({
  hasApprovalSetup,
  onUpdateStatus,
  record,
  onDeleteRecord,
}: {
  hasApprovalSetup?: boolean;
  onUpdateStatus: (record: CashAdvanceRecord, status: CashAdvanceStatus, reason?: string) => void;
  record: CashAdvanceRecord;
  onDeleteRecord?: (record: CashAdvanceRecord) => void;
}) {
  const [dialogAction, setDialogAction] = useState<
    "approve" | "disapprove" | "returnDraft" | "undoApproval" | "undoDisapproval" | "cancel" | "uncancel" | "deleteDraft" | null
  >(null);
  const [reason, setReason] = useState("");
  const closure = useCashAdvanceClosure(record.id);
  const status = record.status;
  const canChangeStatus = !record.hasActiveVoucherUsage;
  const statusDialogCopy = dialogAction
    ? getCashAdvanceStatusDialogCopy(dialogAction, record.transNo, status)
    : null;
  const canEdit = canEditCashAdvanceStatus(status);
  const approval = useCashAdvanceOverviewApproval({
    enabled: hasApprovalSetup,
    referenceId: record.id,
    referenceNo: record.transNo,
  }, undefined, dialogAction === "approve");

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getCashAdvanceEditLink(record.id) }]
    : [];

  if (canChangeStatus && canApproveCashAdvanceStatus(status) && approval.canDecide) {
    items.push({
      type: "button",
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => setDialogAction("approve"),
    });
  }

  if (canChangeStatus && canDisapproveCashAdvanceStatus(status) && approval.canDecide) {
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

  if (canChangeStatus && canReturnToDraftCashAdvanceStatus(status, hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canChangeStatus && canUncancelCashAdvanceStatus(status, hasApprovalSetup)) {
    items.push({ type: "button", icon: Undo2, label: "Uncancel", onSelect: () => setDialogAction("uncancel") });
  }

  if (canChangeStatus && canUndoApprovalCashAdvanceStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => setDialogAction("undoApproval"),
    });
  }

  if (canChangeStatus && canUndoDisapprovalCashAdvanceStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canChangeStatus && canCancelCashAdvanceStatus(status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canChangeStatus && canDeleteDraftCashAdvanceStatus(status) && onDeleteRecord) {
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
      <ModuleTableActions className="!justify-center">
        <Link
          href={getCashAdvanceViewLink(record.id)}
          aria-label={`View cash advance ${record.transNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {record.canManuallyClose ? (
          <button
            type="button"
            disabled={closure.isPending}
            onClick={closure.requestClose}
            className="inline-flex h-8 items-center rounded-md border border-darknavy bg-darknavy px-3 text-sm font-semibold text-white transition hover:bg-darknavy/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {closure.isPending ? "Closing..." : "Close Cash Advance"}
          </button>
        ) : null}
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
            items={items}
            label={`More actions for Cash Advance ${record.transNo}`}
          />
        ) : null}
      </ModuleTableActions>

      {closure.isConfirmOpen ? (
        <AppDialog
          isOpen
          title="Close Cash Advance?"
          description={`Close ${record.transNo} after its liquidation and settlement are complete. This removes the request from the employee's active Cash Advances and releases the amount against their limit.`}
          confirmLabel="Close Cash Advance"
          pendingLabel="Closing..."
          iconTone="success"
          isPending={closure.isPending}
          onConfirm={closure.confirmClose}
          onCancel={closure.cancelClose}
        />
      ) : null}

      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          maxWidthClassName={dialogAction === "approve" && approval.canSetApprovedAmount ? "max-w-3xl" : undefined}
          title={dialogAction === "approve" ? record.transNo : statusDialogCopy.title}
          description={dialogAction === "approve" ? "Are you sure you want to approve this transaction?" : statusDialogCopy.description}
          confirmLabel={statusDialogCopy.confirmLabel}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          iconTone={dialogAction === "approve" ? "approve" : statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          isConfirmDisabled={
            (dialogAction === "disapprove" && !reason.trim()) ||
            (dialogAction === "approve" && Boolean(approval.error || approval.isLoading))
          }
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
              <>
                {approval.isLoading ? <p role="status" className="mb-3 text-sm">Loading approval settings...</p> : null}
                {!approval.canSetApprovedAmount && approval.error ? <p role="alert" className="mb-3 text-sm text-coralpink">{approval.error}</p> : null}
                {approval.canSetApprovedAmount ? (
                  <CashAdvanceApprovalTable
                    rows={approval.rows}
                    rowApproval={approval.rowApproval}
                    error={approval.error}
                    isLoading={approval.isLoading}
                  />
                ) : null}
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
              </>
            ) : undefined
          }
          onCancel={() => {
            setDialogAction(null);
            setReason("");
            approval.resetApprovedAmount();
          }}
          onConfirm={async () => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord?.(record);
            } else if (dialogAction === "approve") {
              if (!(await approval.decide("approve", reason))) return;
            } else if (dialogAction === "disapprove") {
              if (!(await approval.decide("disapprove", reason))) return;
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(record, CashAdvanceStatuses.Draft);
            } else if (dialogAction === "undoApproval") {
              onUpdateStatus(record, CashAdvanceStatuses.ForApproval);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(record, CashAdvanceStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(record, CashAdvanceStatuses.Cancelled);
            } else if (dialogAction === "uncancel") {
              onUpdateStatus(record, CashAdvanceStatuses.Saved);
            }
            setDialogAction(null);
            setReason("");
            approval.resetApprovedAmount();
          }}
        />
      ) : null}
    </>
  );
}
