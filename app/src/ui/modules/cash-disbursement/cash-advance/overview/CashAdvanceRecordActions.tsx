"use client";

import { useState } from "react";
import { Ban, Edit3, Eye, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  CashAdvanceStatuses,
  canApproveCashAdvanceStatus,
  canCancelCashAdvanceStatus,
  canDisapproveCashAdvanceStatus,
  canEditCashAdvanceStatus,
  getCashAdvanceEditLink,
  getCashAdvanceStatusDialogCopy,
  getCashAdvanceViewLink,
} from "@/app/src/constants/modules/cash-disbursement/cash-advance/CashAdvanceConstants";
import type { CashAdvanceRecord, CashAdvanceStatus } from "@/app/src/types/modules/cash-disbursement/cash-advance/CashAdvanceTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@/app/src/ui/shared/module/module-table/ModuleTableActions";

export function CashAdvanceRecordActions({
  onUpdateStatus,
  record,
}: {
  onUpdateStatus: (record: CashAdvanceRecord, status: CashAdvanceStatus) => void;
  record: CashAdvanceRecord;
}) {
  const [statusToConfirm, setStatusToConfirm] = useState<CashAdvanceStatus | null>(null);
  const status = record.status;
  const statusDialogCopy = statusToConfirm ? getCashAdvanceStatusDialogCopy(statusToConfirm, record.transNo, status) : null;
  const canEdit = canEditCashAdvanceStatus(status);
  const items: ModuleActionMenuItem[] = [
    ...(canApproveCashAdvanceStatus(status)
      ? [{ icon: ThumbsUp, label: "Approve", onSelect: () => setStatusToConfirm(CashAdvanceStatuses.Saved), type: "button" as const }]
      : []),
    ...(canDisapproveCashAdvanceStatus(status)
      ? [
          {
            icon: ThumbsDown,
            label: "Disapprove",
            onSelect: () => setStatusToConfirm(CashAdvanceStatuses.Disapproved),
            tone: "danger" as const,
            type: "button" as const,
          },
        ]
      : []),
    ...(status === CashAdvanceStatuses.ForApproval
      ? [{ icon: Undo2, label: "Return to Draft", onSelect: () => setStatusToConfirm(CashAdvanceStatuses.Draft), type: "button" as const }]
      : []),
    ...(canCancelCashAdvanceStatus(status)
      ? [
          {
            icon: Ban,
            label: "Cancel",
            onSelect: () => setStatusToConfirm(CashAdvanceStatuses.Cancelled),
            tone: "danger" as const,
            type: "button" as const,
          },
        ]
      : []),
  ];

  return (
    <>
      <ModuleTableActions className="!justify-center">
        <ModuleTableActionLink
          href={getCashAdvanceViewLink(record.id)}
          icon={Eye}
          label={`View Cash Advance ${record.transNo}`}
          title="View"
          variant="view"
        />
        {canEdit ? (
          <ModuleTableActionLink
            href={getCashAdvanceEditLink(record.id)}
            icon={Edit3}
            label={`Edit Cash Advance ${record.transNo}`}
            title="Edit"
            variant="edit"
          />
        ) : (
          <ModuleTableActionButton disabled icon={Edit3} label={`Edit Cash Advance ${record.transNo}`} title="Edit" variant="edit" />
        )}
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:h-9 [&>button]:w-9"
            items={items}
            label={`More actions for Cash Advance ${record.transNo}`}
          />
        ) : null}
      </ModuleTableActions>

      {statusDialogCopy ? (
        <AppDialog
          isOpen={statusToConfirm !== null}
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          confirmLabel={statusDialogCopy.confirmLabel}
          cancelLabel="Cancel"
          iconTone={statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          onConfirm={() => {
            if (!statusToConfirm) return;
            const targetStatus = statusToConfirm;
            setStatusToConfirm(null);
            onUpdateStatus(record, targetStatus);
          }}
          onCancel={() => setStatusToConfirm(null)}
        />
      ) : null}
    </>
  );
}
