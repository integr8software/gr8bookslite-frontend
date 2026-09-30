import { Ban, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  CashAdvanceStatuses,
  canApproveCashAdvanceStatus,
  canCancelCashAdvanceStatus,
  canDisapproveCashAdvanceStatus,
} from "@/app/src/constants/modules/cash-disbursement/cash-advance/CashAdvanceConstants";
import type { CashAdvanceRecord, CashAdvanceStatus } from "@/app/src/types/modules/cash-disbursement/cash-advance/CashAdvanceTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";
import { moduleHeaderActionClassNames, moduleStatusActionClassNames } from "@/app/src/ui/shared/module/layout/ModuleHeader";

export function CashAdvanceStatusActions({
  onRequestStatusConfirmation,
  onUpdateStatus,
  record,
}: {
  onRequestStatusConfirmation: (status: CashAdvanceStatus) => void;
  onUpdateStatus?: (status: CashAdvanceStatus) => void;
  record?: CashAdvanceRecord | null;
}) {
  const actions = createCashAdvanceStatusActionItems({
    onRequestStatusConfirmation,
    onUpdateStatus,
    record,
  });

  if (actions.length === 0) return null;

  return (
    <>
      <div className="flex items-center gap-2 lg:hidden">
        <ModuleActionMenu items={actions} label="Cash advance actions" />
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

function createCashAdvanceStatusActionItems({
  onRequestStatusConfirmation,
  onUpdateStatus,
  record,
}: {
  onRequestStatusConfirmation: (status: CashAdvanceStatus) => void;
  onUpdateStatus?: (status: CashAdvanceStatus) => void;
  record?: CashAdvanceRecord | null;
}) {
  const status = record?.status ?? CashAdvanceStatuses.Draft;
  const actions: ModuleActionMenuItem[] = [
    ...(canApproveCashAdvanceStatus(status)
      ? [
          {
            disabled: !onUpdateStatus,
            icon: ThumbsUp,
            label: "Approve",
            onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Saved),
            type: "button" as const,
          },
        ]
      : []),
    ...(canDisapproveCashAdvanceStatus(status)
      ? [
          {
            disabled: !onUpdateStatus,
            icon: ThumbsDown,
            label: "Disapprove",
            onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Disapproved),
            tone: "danger" as const,
            type: "button" as const,
          },
        ]
      : []),
    ...(status === CashAdvanceStatuses.ForApproval
      ? [
          {
            disabled: !onUpdateStatus,
            icon: Undo2,
            label: "Return to Draft",
            onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Draft),
            type: "button" as const,
          },
        ]
      : []),
    ...(canCancelCashAdvanceStatus(status)
      ? [
          {
            disabled: !onUpdateStatus,
            icon: Ban,
            label: "Cancel",
            onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Cancelled),
            tone: "danger" as const,
            type: "button" as const,
          },
        ]
      : []),
  ];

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

  if (action.label === "Return to Draft") {
    return moduleStatusActionClassNames.undo;
  }

  if (action.tone === "danger") {
    return moduleStatusActionClassNames.danger;
  }

  return moduleHeaderActionClassNames.secondary;
}
