"use client";

import { useState } from "react";
import { Ban, Edit3, Trash2, Undo2 } from "lucide-react";
import {
  getAdvancesToSuppliersEditLink,
  getAdvancesToSuppliersViewLink,
  AdvancesToSuppliersStatuses,
  canCancelAdvancesToSuppliers,
  canDeleteDraftAdvancesToSuppliers,
  canEditAdvancesToSuppliers,
  canReturnToDraftAdvancesToSuppliers,
  canUndoDisapprovalAdvancesToSuppliers,
  getAdvancesToSuppliersStatusDialogCopy,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersConstants";
import type {
  AdvancesToSuppliersRecord,
  AdvancesToSuppliersUpdateStatusHandler,
} from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function AdvancesToSuppliersRecordActions({
  hasApprovalSetup,
  onUpdateStatus,
  record,
  onDeleteRecord,
}: {
  hasApprovalSetup?: boolean;
  onUpdateStatus: AdvancesToSuppliersUpdateStatusHandler;
  record: AdvancesToSuppliersRecord;
  onDeleteRecord?: (record: AdvancesToSuppliersRecord) => void;
}) {
  const [dialogAction, setDialogAction] = useState<
    "returnDraft" | "undoDisapproval" | "cancel" | "deleteDraft" | null
  >(null);
  const canEdit = canEditAdvancesToSuppliers(record.status);

  const statusDialogCopy = dialogAction
    ? getAdvancesToSuppliersStatusDialogCopy(dialogAction, record.transactionNo, record.status)
    : null;

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getAdvancesToSuppliersEditLink(record.id) }]
    : [];

  // Approve and Disapprove are decided in Approval Transactions, not from this list.
  if (canReturnToDraftAdvancesToSuppliers(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUndoDisapprovalAdvancesToSuppliers(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelAdvancesToSuppliers(record.status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canDeleteDraftAdvancesToSuppliers(record.status) && onDeleteRecord) {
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
          href={getAdvancesToSuppliersViewLink(record.id)}
          aria-label={`View advances to suppliers ${record.transactionNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
            items={items}
            label={`More actions for advances to suppliers ${record.transactionNo}`}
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
              onUpdateStatus(record, AdvancesToSuppliersStatuses.Draft);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(record, AdvancesToSuppliersStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(record, AdvancesToSuppliersStatuses.Cancelled);
            }
            setDialogAction(null);
          }}
        />
      ) : null}
    </>
  );
}
