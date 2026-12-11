import { Ban, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  canCancelRequestForPayment,
  RequestForPaymentStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import type {
  RequestForPaymentConfirmationAction,
  RequestForPaymentRecord,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { moduleHeaderActionClassNames, moduleStatusActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function RequestForPaymentStatusActions({
  canDecideApproval,
  hasApprovalSetup,
  isBusy,
  onRequestConfirmation,
  record,
}: {
  canDecideApproval?: boolean;
  hasApprovalSetup?: boolean;
  /** A save, status change or approval decision is running. */
  isBusy?: boolean;
  onRequestConfirmation: (action: RequestForPaymentConfirmationAction) => void;
  record?: RequestForPaymentRecord | null;
}) {
  const actions = createRequestForPaymentStatusActionItems({
    canDecideApproval,
    hasApprovalSetup,
    onRequestConfirmation,
    record,
  }).map((action) => (action.type === "button" ? { ...action, disabled: action.disabled || isBusy } : action));

  return (
    <>
      <div className="flex items-center gap-2 lg:hidden">
        <ModuleActionMenu items={actions} label="Request for payment actions" />
      </div>
      <div className="hidden flex-wrap gap-2 lg:flex">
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

function createRequestForPaymentStatusActionItems({
  canDecideApproval,
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  canDecideApproval?: boolean;
  hasApprovalSetup?: boolean;
  onRequestConfirmation: (action: RequestForPaymentConfirmationAction) => void;
  record?: RequestForPaymentRecord | null;
}) {
  const status = record?.status ?? RequestForPaymentStatuses.draft;
  const actions: ModuleActionMenuItem[] = [];

  if (hasApprovalSetup) {
    if (status === RequestForPaymentStatuses.forApproval && canDecideApproval) {
      actions.push(
        { icon: ThumbsUp, label: "Approve", onSelect: () => onRequestConfirmation("approve"), type: "button" },
        { icon: ThumbsDown, label: "Disapprove", onSelect: () => onRequestConfirmation("disapprove"), tone: "danger", type: "button" },
      );
    }
    if (status === RequestForPaymentStatuses.forApproval || status === RequestForPaymentStatuses.disapproved) {
      actions.push({ icon: Undo2, label: "Return to Draft", onSelect: () => onRequestConfirmation("returnDraft"), type: "button" });
    }
    if (status === RequestForPaymentStatuses.approved) {
      actions.push({ icon: Undo2, label: "Undo Approval", onSelect: () => onRequestConfirmation("undoApproval"), type: "button" });
    }
    if (status === RequestForPaymentStatuses.disapproved) {
      actions.push({ icon: Undo2, label: "Undo Disapproval", onSelect: () => onRequestConfirmation("undoDisapproval"), type: "button" });
    }
  }

  if (canCancelRequestForPayment(status)) {
    actions.push({ icon: Ban, label: "Cancel", onSelect: () => onRequestConfirmation("cancel"), tone: "danger", type: "button" });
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

  // Cancel uses the standard header button, as on the other transaction screens.
  if (action.label === "Cancel") {
    return moduleHeaderActionClassNames.secondary;
  }

  if (action.tone === "danger") {
    return moduleStatusActionClassNames.danger;
  }

  return moduleHeaderActionClassNames.secondary;
}
