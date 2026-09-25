"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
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
  onUpdateStatus,
  record,
}: {
  onUpdateStatus: RevolvingFundUpdateStatusHandler;
  hasApprovalSetup: boolean;
  record: RevolvingFundRecord;
}) {
  const [status, setStatus] = useState<RevolvingFundStatus | null>(null);
  const [undoAction, setUndoAction] = useState<"Undo Approved" | "Undo Disapproved" | "Return to Draft" | null>(null);
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<RevolvingFundStatus | null>(null);
  const isSaved = record.status === RevolvingFundStatuses.Saved;
  const isDisapproved = record.status === RevolvingFundStatuses.Disapproved;
  const isCancelled = record.status === RevolvingFundStatuses.Cancelled;
  const canEdit = canEditRevolvingFund(record.status);
  const dialogAction = undoAction === "Undo Approved"
    ? "undoApprove"
    : undoAction === "Undo Disapproved"
      ? "undoDisapprove"
      : undoAction === "Return to Draft"
        ? "returnDraft"
      : isCancelled && status && status !== RevolvingFundStatuses.Cancelled
        ? `uncancel${status.replaceAll(" ", "")}` as "uncancelDraft" | "uncancelForApproval" | "uncancelSaved" | "uncancelDisapproved"
        : status === RevolvingFundStatuses.Saved
          ? "approve"
          : status === RevolvingFundStatuses.Disapproved
            ? "disapprove"
            : status === RevolvingFundStatuses.Draft
              ? "returnDraft"
              : status === RevolvingFundStatuses.Cancelled
                ? "cancel"
                : null;
  const statusDialogCopy = status && dialogAction
    ? getRevolvingFundStatusDialogCopy(dialogAction, record.transactionNo, isCancelled ? status : undefined)
    : null;
  const approvalItems: ModuleActionMenuItem[] = hasApprovalSetup ? [
    {
      type: "button",
      icon: isSaved ? Undo2 : ThumbsUp,
      label: isSaved ? "Undo Approved" : "Approve",
      disabled: record.status !== RevolvingFundStatuses.ForApproval && !isSaved,
      onSelect: () => {
        if (isSaved) {
          setUndoAction("Undo Approved");
          setStatus(RevolvingFundStatuses.ForApproval);
        } else {
          setUndoAction(null);
          setStatus(RevolvingFundStatuses.Saved);
        }
      },
    },
    {
      type: "button",
      icon: ThumbsDown,
      label: "Disapprove",
      disabled: record.status !== RevolvingFundStatuses.ForApproval,
      tone: "danger",
      onSelect: () => {
        setUndoAction(null);
        setStatus(RevolvingFundStatuses.Disapproved);
      },
    },
  ] : [];
  const undoDisapprovedItems: ModuleActionMenuItem[] = hasApprovalSetup && isDisapproved
    ? [{
        type: "button",
        icon: Undo2,
        label: "Undo Disapproved",
        onSelect: () => {
          setUndoAction("Undo Disapproved");
          setStatus(RevolvingFundStatuses.ForApproval);
        },
      }]
    : [];
  const returnToDraftItems: ModuleActionMenuItem[] =
    record.status === RevolvingFundStatuses.ForApproval ||
    (isSaved && !hasApprovalSetup)
      ? [{
          type: "button",
          icon: Undo2,
          label: "Return to Draft",
          onSelect: () => {
            setUndoAction("Return to Draft");
            setStatus(RevolvingFundStatuses.Draft);
          },
        }]
      : [];
  const cancelItems: ModuleActionMenuItem[] = isCancelled
    ? statusBeforeCancellation
      ? [{
          type: "button",
          icon: Undo2,
          label: "Uncancelled",
          onSelect: () => setStatus(statusBeforeCancellation),
        }]
      : hasApprovalSetup
      ? [
          { type: "button", icon: Undo2, label: "Uncancel to Draft", onSelect: () => setStatus(RevolvingFundStatuses.Draft) },
          { type: "button", icon: Undo2, label: "Uncancel to For Approval", onSelect: () => setStatus(RevolvingFundStatuses.ForApproval) },
        ]
      : [{ type: "button", icon: Undo2, label: "Uncancelled", onSelect: () => setStatus(RevolvingFundStatuses.Saved) }]
    : [
        {
          type: "button",
          icon: Ban,
          label: "Cancel",
          disabled: hasApprovalSetup && (record.status === RevolvingFundStatuses.Saved || record.status === RevolvingFundStatuses.Disapproved),
          tone: "danger",
          onSelect: () => {
            setStatusBeforeCancellation(record.status);
            setStatus(RevolvingFundStatuses.Cancelled);
          },
        },
      ];
  const items: ModuleActionMenuItem[] = [
    ...approvalItems,
    ...undoDisapprovedItems,
    ...returnToDraftItems,
    ...cancelItems,
  ];

  return (
    <>
      <ModuleTableActions className="w-full !justify-center">
        <ModuleTableActionLink
          href={getRevolvingFundViewLink(record.id)}
          icon={Eye}
          label={`View revolving fund fund ${record.transactionNo}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getRevolvingFundEditLink(record.id)}
            icon={Edit3}
            label={`Edit revolving fund fund ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton
            disabled
            icon={Edit3}
            label={`Edit revolving fund fund ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        )}
        <ModuleActionMenu
          className="[&>button]:h-9 [&>button]:w-9"
          items={items}
          label={`More actions for revolving fund fund ${record.transactionNo}`}
        />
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
    </>
  );
}
