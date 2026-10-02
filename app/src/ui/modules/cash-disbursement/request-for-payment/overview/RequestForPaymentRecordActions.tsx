"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  RequestForPaymentStatuses,
  canEditRequestForPayment,
  getRequestForPaymentEditLink,
  getRequestForPaymentViewLink,
} from "@/app/src/constants/modules/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import type {
  RequestForPaymentRecord,
  RequestForPaymentStatus,
  RequestForPaymentUpdateStatusHandler,
} from "@/app/src/types/modules/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/ui/shared/module/module-table/ModuleTableActions";

export function RequestForPaymentRecordActions({
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  onUpdateStatus: RequestForPaymentUpdateStatusHandler;
  onDeleteRecord: (record: RequestForPaymentRecord) => void;
  record: RequestForPaymentRecord;
}) {
  const [status, setStatus] = useState<RequestForPaymentStatus | null>(null);
  const [isDeleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
  const isApproved = record.status === RequestForPaymentStatuses.approved;
  const isDisapproved = record.status === RequestForPaymentStatuses.disapproved;
  const canEdit = canEditRequestForPayment(record.status);

  const items: ModuleActionMenuItem[] = [
    ...(record.status === RequestForPaymentStatuses.forApproval ? [{
      type: "button" as const,
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => setStatus(RequestForPaymentStatuses.approved),
    }, {
      type: "button" as const,
      icon: ThumbsDown,
      label: "Disapprove",
      tone: "danger" as const,
      onSelect: () => setStatus(RequestForPaymentStatuses.disapproved),
    }] : []),
    ...(record.status === RequestForPaymentStatuses.forApproval || isDisapproved
      ? [{ type: "button" as const, icon: Undo2, label: "Return to Draft", onSelect: () => setStatus(RequestForPaymentStatuses.draft) }]
      : []),
    ...(isApproved
      ? [{ type: "button" as const, icon: Undo2, label: "Undo Approval", onSelect: () => setStatus(RequestForPaymentStatuses.forApproval) }]
      : []),
    ...(isDisapproved
      ? [{ type: "button" as const, icon: Undo2, label: "Undo Disapproval", onSelect: () => setStatus(RequestForPaymentStatuses.forApproval) }]
      : []),
    ...(record.status === RequestForPaymentStatuses.forApproval || isApproved || isDisapproved ? [{
      type: "button" as const,
      icon: Ban,
      label: "Cancel",
      tone: "danger" as const,
      onSelect: () => setStatus(RequestForPaymentStatuses.cancelled),
    }] : []),
    ...(record.status === RequestForPaymentStatuses.draft
      ? [{ type: "button" as const, icon: Trash2, label: "Delete Draft", tone: "danger" as const, onSelect: () => setDeleteConfirmationOpen(true) }]
      : []),
  ];

  return (
    <>
      <ModuleTableActions className="w-full !justify-center">
        <ModuleTableActionLink
          href={getRequestForPaymentViewLink(record.id)}
          icon={Eye}
          label={`View payment request ${record.transactionNo}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getRequestForPaymentEditLink(record.id)}
            icon={Edit3}
            label={`Edit payment request ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton
            disabled
            icon={Edit3}
            label={`Edit payment request ${record.transactionNo}`}
            title="Edit"
            variant="edit"
          />
        )}
        <ModuleActionMenu
          className="[&>button]:h-9 [&>button]:w-9"
          items={items}
          label={`More actions for payment request ${record.transactionNo}`}
        />
      </ModuleTableActions>
      {status ? (
        <AppDialog
          isOpen
          title={status === RequestForPaymentStatuses.draft ? "Return Request for Payment to Draft?" : status === RequestForPaymentStatuses.forApproval ? isApproved ? "Undo Approval?" : "Undo Disapproval?" : `Mark as ${status}?`}
          description={`This will update ${record.transactionNo} to ${status}.`}
          confirmLabel={status === RequestForPaymentStatuses.draft ? "Return to Draft" : status === RequestForPaymentStatuses.forApproval ? isApproved ? "Undo Approval" : "Undo Disapproval" : `Mark as ${status}`}
          tone={status === RequestForPaymentStatuses.approved ? "success" : "danger"}
          onCancel={() => setStatus(null)}
          onConfirm={() => {
            onUpdateStatus(record, status);
            setStatus(null);
          }}
        />
      ) : null}
      <AppDialog
        isOpen={isDeleteConfirmationOpen}
        title="Delete Request for Payment Draft?"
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
