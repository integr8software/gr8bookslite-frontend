import { Ban, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  DisbursementVoucherStatuses,
  canApproveDisbursementVoucherStatus,
  canCancelDisbursementVoucherStatus,
  canDisapproveDisbursementVoucherStatus,
  canReturnToDraftDisbursementVoucherStatus,
  canUndoDisapprovalDisbursementVoucherStatus,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import type {
  DisbursementTransactionRecord,
  DisbursementVoucherRecord,
  DisbursementVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { VoucherReportPreviewFormat } from "@/app/src/types/shared/reports/ReportTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import { moduleHeaderActionClassNames, moduleStatusActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";
import { VoucherReportPreviewAction } from "@/app/src/ui/shared/reports/Reports";
import { DisbursementVoucherActionHistory } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherActionHistory";

export function DisbursementVoucherStatusActions({
  hasApprovalSetup,
  onRequestStatusConfirmation,
  onUpdateStatus,
  onPreview,
  transaction,
  voucher,
}: {
  hasApprovalSetup?: boolean;
  onRequestStatusConfirmation: (status: DisbursementVoucherStatus) => void;
  onUpdateStatus?: (status: DisbursementVoucherStatus) => void;
  onPreview?: (format: VoucherReportPreviewFormat) => void;
  transaction?: DisbursementTransactionRecord;
  voucher?: DisbursementVoucherRecord;
}) {
  const actions = createDisbursementVoucherStatusActionItems({
    hasApprovalSetup,
    onRequestStatusConfirmation,
    onUpdateStatus,
    transaction,
    voucher,
  });
  return (
    <>
      <div className="flex items-center gap-2 lg:hidden">
        {onPreview ? <VoucherReportPreviewAction onPreview={onPreview} /> : null}
        <DisbursementVoucherActionHistory transaction={transaction} voucher={voucher} />
        <ModuleActionMenu items={actions} label="Disbursement voucher actions" />
      </div>
      <div className="hidden flex-wrap gap-2 lg:flex">
        {onPreview ? <VoucherReportPreviewAction onPreview={onPreview} /> : null}
        <DisbursementVoucherActionHistory transaction={transaction} voucher={voucher} />
        {actions.map((action) => {
          if (action.type === "button") {
            return <HeaderActionButton key={action.label} action={action} />;
          }

          return null;
        })}
      </div>
    </>
  );
}

function createDisbursementVoucherStatusActionItems({
  hasApprovalSetup,
  onRequestStatusConfirmation,
  onUpdateStatus,
  transaction,
  voucher,
}: {
  hasApprovalSetup?: boolean;
  onRequestStatusConfirmation: (status: DisbursementVoucherStatus) => void;
  onUpdateStatus?: (status: DisbursementVoucherStatus) => void;
  transaction?: DisbursementTransactionRecord;
  voucher?: DisbursementVoucherRecord;
}) {
  const status = voucher?.status ?? transaction?.status ?? DisbursementVoucherStatuses.Open;
  const actions: ModuleActionMenuItem[] = [];

  if (canApproveDisbursementVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => onRequestStatusConfirmation(DisbursementVoucherStatuses.Posted),
      type: "button",
    });
  }

  if (canDisapproveDisbursementVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: ThumbsDown,
      label: "Disapprove",
      tone: "danger",
      onSelect: () => onRequestStatusConfirmation(DisbursementVoucherStatuses.Disapproved),
      type: "button",
    });
  }

  if (canReturnToDraftDisbursementVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => onRequestStatusConfirmation(DisbursementVoucherStatuses.Draft),
      type: "button",
    });
  }

  if (canUndoDisapprovalDisbursementVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => onRequestStatusConfirmation(DisbursementVoucherStatuses.ForApproval),
      type: "button",
    });
  }

  if (canCancelDisbursementVoucherStatus(status)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => onRequestStatusConfirmation(DisbursementVoucherStatuses.Cancelled),
      type: "button",
    });
  }

  return actions;
}

function HeaderActionButton({ action }: { action: Extract<ModuleActionMenuItem, { type: "button" }> }) {
  const Icon = action.icon;
  const className = getStatusActionButtonClassName(action);

  return (
    <button type="button" disabled={action.disabled} onClick={action.onSelect} className={className}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      {action.label}
    </button>
  );
}

function getStatusActionButtonClassName(action: Extract<ModuleActionMenuItem, { type: "button" }>) {
  if (action.label === "Approve") {
    return moduleStatusActionClassNames.approve;
  }

  if (action.label === "Disapprove") {
    return moduleStatusActionClassNames.disapprove;
  }

  if (action.label === "Cancel") {
    return moduleStatusActionClassNames.cancel;
  }

  if (action.label === "Return to Draft" || action.label === "Undo Disapproval") {
    return moduleStatusActionClassNames.undo;
  }

  if (action.tone === "danger") {
    return moduleStatusActionClassNames.danger;
  }

  return moduleHeaderActionClassNames.secondary;
}
