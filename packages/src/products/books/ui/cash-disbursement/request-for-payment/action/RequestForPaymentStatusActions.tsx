import { Ban, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { RequestForPaymentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import type {
  RequestForPaymentConfirmationAction,
  RequestForPaymentRecord,
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { moduleHeaderActionClassNames, moduleStatusActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function RequestForPaymentStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  hasApprovalSetup?: boolean;
  onRequestConfirmation: (action: RequestForPaymentConfirmationAction) => void;
  record?: RequestForPaymentRecord | null;
}) {
  const actions = createRequestForPaymentStatusActionItems({
    hasApprovalSetup,
    onRequestConfirmation,
    record,
  });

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
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  hasApprovalSetup?: boolean;
  onRequestConfirmation: (action: RequestForPaymentConfirmationAction) => void;
  record?: RequestForPaymentRecord | null;
}) {
  const status = record?.status ?? RequestForPaymentStatuses.draft;
  const isCancelled = status === RequestForPaymentStatuses.cancelled;
  const isClosed = status === RequestForPaymentStatuses.closed;

  const actions: ModuleActionMenuItem[] = [];

  if (Boolean(hasApprovalSetup)) {
    actions.push(
      {
        disabled: status !== RequestForPaymentStatuses.forApproval,
        icon: ThumbsUp,
        label: "Approve",
        onSelect: () => onRequestConfirmation("approve"),
        type: "button",
      },
      {
        disabled: status !== RequestForPaymentStatuses.forApproval,
        icon: ThumbsDown,
        label: "Disapprove",
        onSelect: () => onRequestConfirmation("disapprove"),
        tone: "danger",
        type: "button",
      },
      {
        disabled: status !== RequestForPaymentStatuses.forApproval && status !== RequestForPaymentStatuses.disapproved,
        icon: Undo2,
        label: "Return to Draft",
        onSelect: () => onRequestConfirmation("returnDraft"),
        type: "button",
      },
      {
        disabled: status !== RequestForPaymentStatuses.approved,
        icon: Undo2,
        label: "Undo Approval",
        onSelect: () => onRequestConfirmation("undoApproval"),
        type: "button",
      },
      {
        disabled: status !== RequestForPaymentStatuses.disapproved,
        icon: Undo2,
        label: "Undo Disapproval",
        onSelect: () => onRequestConfirmation("undoDisapproval"),
        type: "button",
      },
    );
  }

  actions.push({
    disabled: status === RequestForPaymentStatuses.draft || isCancelled || isClosed,
    icon: Ban,
    label: "Cancel",
    onSelect: () => onRequestConfirmation("cancel"),
    tone: "danger",
    type: "button",
  });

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

  if (action.tone === "danger") {
    return moduleStatusActionClassNames.danger;
  }

  return moduleHeaderActionClassNames.secondary;
}
