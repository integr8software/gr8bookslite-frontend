"use client";

import { useState } from "react";
import { Ban, Edit3, Trash2, Undo2 } from "lucide-react";
import {
  CashAdvanceStatuses,
  canCancelCashAdvanceStatus,
  canDeleteDraftCashAdvanceStatus,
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
    "returnDraft" | "undoApproval" | "undoDisapproval" | "cancel" | "uncancel" | "deleteDraft" | null
  >(null);
  const closure = useCashAdvanceClosure(record.id);
  const status = record.status;
  const canChangeStatus = !record.hasActiveVoucherUsage;
  const statusDialogCopy = dialogAction
    ? getCashAdvanceStatusDialogCopy(dialogAction, record.transNo, status)
    : null;
  const canEdit = canEditCashAdvanceStatus(status);

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getCashAdvanceEditLink(record.id) }]
    : [];

  // Approve and Disapprove are decided in Approval Transactions, not from this list.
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
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          confirmLabel={statusDialogCopy.confirmLabel}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          iconTone={statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          onCancel={() => {
            setDialogAction(null);
          }}
          onConfirm={async () => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord?.(record);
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
          }}
        />
      ) : null}
    </>
  );
}
