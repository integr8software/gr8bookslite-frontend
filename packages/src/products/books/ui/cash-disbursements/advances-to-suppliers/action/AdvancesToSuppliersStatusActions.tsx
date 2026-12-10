import { Ban, Undo2 } from "lucide-react";
import {
  AdvancesToSuppliersStatuses,
  canCancelAdvancesToSuppliers,
  canReturnToDraftAdvancesToSuppliers,
  canUndoDisapprovalAdvancesToSuppliers,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersConstants";
import type {
  AdvancesToSuppliersConfirmationAction,
  AdvancesToSuppliersRecord,
} from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { moduleHeaderActionClassNames, moduleStatusActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function AdvancesToSuppliersStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  hasApprovalSetup?: boolean;
  onRequestConfirmation: (action: AdvancesToSuppliersConfirmationAction) => void;
  record?: AdvancesToSuppliersRecord | null;
}) {
  const actions = createAdvancesToSuppliersStatusActionItems({
    hasApprovalSetup,
    onRequestConfirmation,
    record,
  });

  return (
    <>
      <div className="flex items-center gap-2 lg:hidden">
        <ModuleActionMenu items={actions} label="Advances to suppliers actions" />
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

function createAdvancesToSuppliersStatusActionItems({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  hasApprovalSetup?: boolean;
  onRequestConfirmation: (action: AdvancesToSuppliersConfirmationAction) => void;
  record?: AdvancesToSuppliersRecord | null;
}) {
  const status = record?.status ?? AdvancesToSuppliersStatuses.Draft;
  const actions: ModuleActionMenuItem[] = [];

  // Approve and Disapprove live in the approval audit section, which goes through the approval transaction.
  if (canReturnToDraftAdvancesToSuppliers(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => onRequestConfirmation("returnDraft"),
    });
  }

  if (canUndoDisapprovalAdvancesToSuppliers(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => onRequestConfirmation("undoDisapproval"),
    });
  }

  if (canCancelAdvancesToSuppliers(status)) {
    actions.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => onRequestConfirmation("cancel"),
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

  // Cancel uses the standard header button, as on the other transaction screens.
  if (action.label === "Cancel") {
    return moduleHeaderActionClassNames.secondary;
  }

  if (action.tone === "danger") {
    return moduleStatusActionClassNames.danger;
  }

  return moduleHeaderActionClassNames.secondary;
}
