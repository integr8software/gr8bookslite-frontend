import { Ban, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  CashVoucherStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import {
  canApproveCashVoucherStatus,
  canCancelCashVoucherStatus,
  canDisapproveCashVoucherStatus,
  canReturnToDraftCashVoucherStatus,
  canUndoDisapprovalCashVoucherStatus,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherActionData";
import type {
  CashVoucherTransactionRecord,
  CashVoucherRecord,
  CashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import type { VoucherReportPreviewFormat } from "@gr8books/frontend/shared/types/reports/ReportTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { moduleHeaderActionClassNames, moduleStatusActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { VoucherReportPreviewAction } from "@gr8books/frontend/shared/ui/reports/ReportPreview";
import { CashVoucherActionHistory } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherActionHistory";

export function CashVoucherStatusActions({
  canDecideApproval,
  hasApprovalSetup,
  onRequestStatusConfirmation,
  onUpdateStatus,
  onPreview,
  transaction,
  voucher,
}: {
  canDecideApproval?: boolean;
  hasApprovalSetup?: boolean;
  onRequestStatusConfirmation: (status: CashVoucherStatus) => void;
  onUpdateStatus?: (status: CashVoucherStatus) => void;
  onPreview?: (format: VoucherReportPreviewFormat) => void;
  transaction?: CashVoucherTransactionRecord;
  voucher?: CashVoucherRecord;
}) {
  const actions = createCashVoucherStatusActionItems({
    canDecideApproval,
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
        <CashVoucherActionHistory transaction={transaction} voucher={voucher} />
        <ModuleActionMenu items={actions} label="Cash Voucher Actions" />
      </div>
      <div className="hidden flex-wrap gap-2 lg:flex">
        {onPreview ? <VoucherReportPreviewAction onPreview={onPreview} /> : null}
        <CashVoucherActionHistory transaction={transaction} voucher={voucher} />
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

function createCashVoucherStatusActionItems({
  canDecideApproval,
  hasApprovalSetup,
  onRequestStatusConfirmation,
  onUpdateStatus,
  transaction,
  voucher,
}: {
  canDecideApproval?: boolean;
  hasApprovalSetup?: boolean;
  onRequestStatusConfirmation: (status: CashVoucherStatus) => void;
  onUpdateStatus?: (status: CashVoucherStatus) => void;
  transaction?: CashVoucherTransactionRecord;
  voucher?: CashVoucherRecord;
}) {
  const status = voucher?.status ?? transaction?.status ?? CashVoucherStatuses.Open;
  const actions: ModuleActionMenuItem[] = [];

  if (canApproveCashVoucherStatus(status) && Boolean(hasApprovalSetup && canDecideApproval)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => onRequestStatusConfirmation(CashVoucherStatuses.Posted),
      type: "button",
    });
  }

  if (canDisapproveCashVoucherStatus(status) && Boolean(hasApprovalSetup && canDecideApproval)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: ThumbsDown,
      label: "Disapprove",
      tone: "danger",
      onSelect: () => onRequestStatusConfirmation(CashVoucherStatuses.Disapproved),
      type: "button",
    });
  }

  if (canReturnToDraftCashVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => onRequestStatusConfirmation(CashVoucherStatuses.Draft),
      type: "button",
    });
  }

  if (canUndoDisapprovalCashVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => onRequestStatusConfirmation(CashVoucherStatuses.ForApproval),
      type: "button",
    });
  }

  if (canCancelCashVoucherStatus(status)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => onRequestStatusConfirmation(CashVoucherStatuses.Cancelled),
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
