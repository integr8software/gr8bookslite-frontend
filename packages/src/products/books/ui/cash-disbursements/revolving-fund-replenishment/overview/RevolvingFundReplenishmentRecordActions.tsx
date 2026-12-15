"use client";

import { useState } from "react";
import { Ban, Edit3, Trash2, Undo2 } from "lucide-react";
import {
  RevolvingFundReplenishmentStatuses,
  canCancelRevolvingFundReplenishment,
  canDeleteDraftRevolvingFundReplenishment,
  canEditRevolvingFundReplenishment,
  canReturnToDraftRevolvingFundReplenishment,
  canUncancelRevolvingFundReplenishment,
  canUndoApprovalRevolvingFundReplenishment,
  canUndoDisapprovalRevolvingFundReplenishment,
  getRevolvingFundReplenishmentEditLink,
  getRevolvingFundReplenishmentStatusDialogCopy,
  getRevolvingFundReplenishmentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentRecord,
  RevolvingFundReplenishmentUpdateStatusHandler,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function RevolvingFundReplenishmentRecordActions({
  hasApprovalSetup,
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  hasApprovalSetup?: boolean;
  onUpdateStatus: RevolvingFundReplenishmentUpdateStatusHandler;
  onDeleteRecord?: (record: RevolvingFundReplenishmentRecord) => void;
  record: RevolvingFundReplenishmentRecord;
}) {
  const [dialogAction, setDialogAction] = useState<
    "returnDraft" | "uncancel" | "undoApproval" | "undoDisapproval" | "cancel" | "deleteDraft" | null
  >(null);
  const canEdit = canEditRevolvingFundReplenishment(record.status);

  const statusDialogCopy = dialogAction
    ? getRevolvingFundReplenishmentStatusDialogCopy(dialogAction, record.transactionNo, record.status)
    : null;

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getRevolvingFundReplenishmentEditLink(record.id) }]
    : [];

  // Approve and Disapprove are decided in Approval Transactions, not from this list.
  if (canReturnToDraftRevolvingFundReplenishment(record.status, hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUncancelRevolvingFundReplenishment(record.status, hasApprovalSetup)) {
    items.push({ type: "button", icon: Undo2, label: "Uncancel", onSelect: () => setDialogAction("uncancel") });
  }

  if (canUndoApprovalRevolvingFundReplenishment(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => setDialogAction("undoApproval"),
    });
  }

  if (canUndoDisapprovalRevolvingFundReplenishment(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelRevolvingFundReplenishment(record.status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canDeleteDraftRevolvingFundReplenishment(record.status) && onDeleteRecord) {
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
          href={getRevolvingFundReplenishmentViewLink(record.id)}
          aria-label={`View revolving fund replenishment ${record.transactionNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
            items={items}
            label={`More actions for revolving fund replenishment ${record.transactionNo}`}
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
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(record, RevolvingFundReplenishmentStatuses.Draft);
            } else if (dialogAction === "uncancel") {
              onUpdateStatus(record, RevolvingFundReplenishmentStatuses.Draft);
            } else if (dialogAction === "undoApproval") {
              onUpdateStatus(record, RevolvingFundReplenishmentStatuses.ForApproval);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(record, RevolvingFundReplenishmentStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(record, RevolvingFundReplenishmentStatuses.Cancelled);
            }
            setDialogAction(null);
          }}
        />
      ) : null}
    </>
  );
}
