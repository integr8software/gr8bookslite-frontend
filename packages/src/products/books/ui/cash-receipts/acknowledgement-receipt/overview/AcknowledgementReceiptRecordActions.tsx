"use client";

import { useState } from "react";
import { Ban, Clock3, Edit3, Eye, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { useApprovalDecision } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalDecision";
import { AcknowledgementReceiptQueryKeys } from "@gr8books/frontend/products/books/services/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptQueryKeys";
import type {
  AcknowledgementReceiptRecord,
  AcknowledgementReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

type AcknowledgementReceiptDialogAction = "submit" | "approve" | "disapprove" | "undoDisapproval" | "cancel" | "uncancel";

/**
 * Backend status rules: Draft -> For Approval (posts at once when no approval rule), Draft/For Approval -> Cancelled,
 * Disapproved -> Draft, Cancelled -> Draft (Uncancel, refused when the receipt's checks or sources are no longer available).
 * Posted is final. Approve and Disapprove go through the approval transaction, never a direct status change.
 */
export function AcknowledgementReceiptRecordActions({
  baseHref,
  receiptLabel = "Acknowledgement Receipt",
  record,
  onDecided,
  onUpdateStatus,
}: {
  baseHref: string;
  receiptLabel?: string;
  record: AcknowledgementReceiptRecord;
  onDecided: () => void;
  onUpdateStatus: (record: AcknowledgementReceiptRecord, status: AcknowledgementReceiptStatus) => void;
}) {
  const [dialogAction, setDialogAction] = useState<AcknowledgementReceiptDialogAction | null>(null);
  const [remarks, setRemarks] = useState("");
  const recordLabel = `${receiptLabel} ${record.receiptNo}`;
  const isForApproval = record.status === "For Approval";
  const isDraft = record.status === "Draft";
  const approval = useApprovalDecision({
    enabled: isForApproval,
    moduleScope: "AR",
    queryKey: AcknowledgementReceiptQueryKeys.all,
    referenceId: record.id,
    referenceNo: record.transactionNo ?? record.receiptNo,
  });
  // The backend only accepts edits to Draft receipts.
  const canEdit = isDraft;

  const overflowItems: ModuleActionMenuItem[] = [];
  if (isDraft) {
    overflowItems.push({ icon: Clock3, label: "Submit for Approval", onSelect: () => setDialogAction("submit"), type: "button" });
  }
  if (isForApproval && approval.canDecide) {
    overflowItems.push(
      { icon: ThumbsUp, label: "Approve", onSelect: () => setDialogAction("approve"), type: "button" },
      { icon: ThumbsDown, label: "Disapprove", onSelect: () => setDialogAction("disapprove"), tone: "danger", type: "button" },
    );
  }
  if (record.status === "Disapproved") {
    overflowItems.push({ icon: Undo2, label: "Undo Disapproval", onSelect: () => setDialogAction("undoDisapproval"), type: "button" });
  }
  if (isDraft || isForApproval) {
    overflowItems.push({ icon: Ban, label: "Cancel", onSelect: () => setDialogAction("cancel"), tone: "danger", type: "button" });
  }
  if (record.status === "Cancelled") {
    overflowItems.push({ icon: Undo2, label: "Uncancel", onSelect: () => setDialogAction("uncancel"), type: "button" });
  }

  const dialogCopy = dialogAction ? getDialogCopy(dialogAction, recordLabel) : null;

  function closeDialog() {
    setDialogAction(null);
    setRemarks("");
  }

  async function confirmDialog() {
    if (dialogAction === "approve" || dialogAction === "disapprove") {
      if (!(await approval.decide(dialogAction, remarks))) return;
      onDecided();
    } else if (dialogAction === "submit") {
      onUpdateStatus(record, "For Approval");
    } else if (dialogAction === "undoDisapproval" || dialogAction === "uncancel") {
      onUpdateStatus(record, "Draft");
    } else if (dialogAction === "cancel") {
      onUpdateStatus(record, "Cancelled");
    }
    closeDialog();
  }

  return (
    <>
      <ModuleTableActions className="justify-center!">
        <ModuleTableActionLink
          href={`${baseHref}/view/${record.id}`}
          icon={Eye}
          label={`View ${recordLabel}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={`${baseHref}/edit/${record.id}`}
            icon={Edit3}
            label={`Edit ${recordLabel}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton disabled icon={Edit3} label={`Edit ${recordLabel}`} title="Edit" variant="edit" />
        )}
        {overflowItems.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:h-9 [&>button]:w-9"
            items={overflowItems}
            label={`More actions for ${recordLabel}`}
          />
        ) : null}
      </ModuleTableActions>
      {dialogAction && dialogCopy ? (
        <AppDialog
          isOpen
          title={dialogCopy.title}
          description={dialogCopy.description}
          confirmLabel={dialogCopy.confirmLabel}
          tone={dialogCopy.tone}
          isConfirmDisabled={dialogAction === "disapprove" && !remarks.trim()}
          isPending={approval.isPending}
          content={
            dialogAction === "approve" || dialogAction === "disapprove" ? (
              <label className="block text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-darknavy/70">
                  {dialogAction === "disapprove" ? (
                    <>
                      Reason for Disapproval <span className="text-rose-500">*</span>
                    </>
                  ) : (
                    "Remarks"
                  )}
                </span>
                <textarea
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  placeholder={dialogAction === "disapprove" ? "Enter reason for disapproval..." : "Add remarks for this action"}
                  rows={3}
                  className="mt-1.5 w-full rounded-md border border-darknavy/15 p-2.5 text-sm text-darknavy outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                />
              </label>
            ) : undefined
          }
          onCancel={closeDialog}
          onConfirm={confirmDialog}
        />
      ) : null}
    </>
  );
}

function getDialogCopy(action: AcknowledgementReceiptDialogAction, recordLabel: string) {
  switch (action) {
    case "submit":
      return { confirmLabel: "Submit", description: `Submit ${recordLabel} for approval?`, title: "Submit for Approval", tone: "question" as const };
    case "approve":
      return { confirmLabel: "Approve", description: `Approve ${recordLabel}?`, title: "Approve", tone: "success" as const };
    case "disapprove":
      return { confirmLabel: "Disapprove", description: `Disapprove ${recordLabel}?`, title: "Disapprove", tone: "danger" as const };
    case "undoDisapproval":
      return { confirmLabel: "Return to Draft", description: `Return ${recordLabel} to Draft?`, title: "Undo Disapproval", tone: "question" as const };
    case "cancel":
      return { confirmLabel: "Cancel Receipt", description: `Cancel ${recordLabel}?`, title: "Cancel", tone: "danger" as const };
    case "uncancel":
      return {
        confirmLabel: "Uncancel",
        description: `Return ${recordLabel} to Draft? This is refused when its checks or copied sources are no longer available.`,
        title: "Uncancel",
        tone: "question" as const,
      };
  }
}
