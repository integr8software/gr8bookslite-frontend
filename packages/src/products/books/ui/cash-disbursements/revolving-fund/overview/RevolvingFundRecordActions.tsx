"use client";

import { useState } from "react";
import { Ban, Clock3, Edit3, Trash2, Undo2 } from "lucide-react";
import {
  RevolvingFundStatuses,
  canCancelRevolvingFund,
  canDeleteDraftRevolvingFund,
  canEditRevolvingFund,
  canReturnToDraftRevolvingFund,
  canUncancelRevolvingFund,
  canUndoApprovalRevolvingFund,
  canUndoDisapprovalRevolvingFund,
  getRevolvingFundEditLink,
  getRevolvingFundStatusDialogCopy,
  getRevolvingFundViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundRecord,
  RevolvingFundUpdateStatusHandler,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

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
    "submitApproval" | "returnDraft" | "uncancel" | "undoApproval" | "undoDisapproval" | "cancel" | "deleteDraft" | null
  >(null);
  const canEdit = canEditRevolvingFund(record.status);

  const statusDialogCopy = dialogAction
    ? getRevolvingFundStatusDialogCopy(dialogAction, record.transactionNo, record.status)
    : null;

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getRevolvingFundEditLink(record.id) }]
    : [];

  if (record.status === RevolvingFundStatuses.Draft && hasApprovalSetup) {
    items.push({ type: "button", icon: Clock3, label: "Submit", onSelect: () => setDialogAction("submitApproval") });
  }

  // Approve and Disapprove are decided in Approval Transactions, not from this list.
  if (canReturnToDraftRevolvingFund(record.status, hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUncancelRevolvingFund(record.status, hasApprovalSetup)) {
    items.push({ type: "button", icon: Undo2, label: "Uncancel", onSelect: () => setDialogAction("uncancel") });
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

  if (canCancelRevolvingFund(record.status) && !record.releasedAt) {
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
        <Link
          href={getRevolvingFundViewLink(record.id)}
          aria-label={`View revolving fund ${record.transactionNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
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
          onCancel={() => {
            setDialogAction(null);
          }}
          onConfirm={async () => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord?.(record);
            } else if (dialogAction === "submitApproval") {
              onUpdateStatus(record, RevolvingFundStatuses.ForApproval);
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(record, RevolvingFundStatuses.Draft);
            } else if (dialogAction === "uncancel") {
              onUpdateStatus(record, RevolvingFundStatuses.Draft);
            } else if (dialogAction === "undoApproval") {
              onUpdateStatus(record, RevolvingFundStatuses.ForApproval);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(record, RevolvingFundStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(record, RevolvingFundStatuses.Cancelled);
            }
            setDialogAction(null);
          }}
        />
      ) : null}
    </>
  );
}
