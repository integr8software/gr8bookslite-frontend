import { Ban, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  CashAdvanceStatuses,
  canApproveCashAdvanceStatus,
  canCancelCashAdvanceStatus,
  canDisapproveCashAdvanceStatus,
  canReturnToDraftCashAdvanceStatus,
  canUndoApprovalCashAdvanceStatus,
  canUndoDisapprovalCashAdvanceStatus,
  canUncancelCashAdvanceStatus,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import type { CashAdvanceRecord, CashAdvanceStatus } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";

export function CashAdvanceStatusActions({
  canDecideApproval,
  hasApprovalSetup,
  onRequestStatusConfirmation,
  onUpdateStatus,
  record,
}: {
  canDecideApproval?: boolean;
  hasApprovalSetup?: boolean;
  onRequestStatusConfirmation: (status: CashAdvanceStatus) => void;
  onUpdateStatus?: (status: CashAdvanceStatus) => void;
  record?: CashAdvanceRecord | null;
}) {
  const actions = createCashAdvanceStatusActionItems({
    canDecideApproval,
    hasApprovalSetup,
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
  canDecideApproval,
  hasApprovalSetup,
  onRequestStatusConfirmation,
  onUpdateStatus,
  record,
}: {
  canDecideApproval?: boolean;
  hasApprovalSetup?: boolean;
  onRequestStatusConfirmation: (status: CashAdvanceStatus) => void;
  onUpdateStatus?: (status: CashAdvanceStatus) => void;
  record?: CashAdvanceRecord | null;
}) {
  const status = record?.status ?? CashAdvanceStatuses.Draft;
  const actions: ModuleActionMenuItem[] = [];
  if (record?.hasActiveVoucherUsage) return actions;

  if (canApproveCashAdvanceStatus(status) && Boolean(hasApprovalSetup) && canDecideApproval) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Saved),
      type: "button" as const,
    });
  }

  if (canDisapproveCashAdvanceStatus(status) && Boolean(hasApprovalSetup) && canDecideApproval) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: ThumbsDown,
      label: "Disapprove",
      onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Disapproved),
      tone: "danger" as const,
      type: "button" as const,
    });
  }

  if (canCancelCashAdvanceStatus(status)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Ban,
      label: "Cancel",
      onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Cancelled),
      tone: "danger" as const,
      type: "button" as const,
    });
  }

  if (canReturnToDraftCashAdvanceStatus(status, hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Draft),
      type: "button" as const,
    });
  }

  if (canUncancelCashAdvanceStatus(status, hasApprovalSetup)) {
    actions.push({ disabled: !onUpdateStatus, icon: Undo2, label: "Uncancel",
      onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.Saved), type: "button" as const });
  }

  if (canUndoApprovalCashAdvanceStatus(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.ForApproval),
      type: "button" as const,
    });
  }

  if (canUndoDisapprovalCashAdvanceStatus(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: !onUpdateStatus,
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => onRequestStatusConfirmation(CashAdvanceStatuses.ForApproval),
      type: "button" as const,
    });
  }

  return actions;
}

function HeaderActionButton({ action }: { action: Extract<ModuleActionMenuItem, { type: "button" }> }) {
  return (
    <ModuleActionButton
      variant="secondary"
      disabled={action.disabled}
      icon={action.icon}
      label={action.label}
      onAction={action.onSelect}
    />
  );
}
