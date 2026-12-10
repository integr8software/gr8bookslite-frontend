import { Ban, CheckCircle } from "lucide-react";
import { BeginningBalanceUploaderStatuses } from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type {
  BeginningBalanceUploaderConfirmationAction,
  BeginningBalanceUploaderRecord,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { moduleHeaderActionClassNames, moduleStatusActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function BeginningBalanceUploaderStatusActions({
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: BeginningBalanceUploaderConfirmationAction) => void;
  record?: BeginningBalanceUploaderRecord | null;
}) {
  const actions = createBeginningBalanceStatusActionItems({
    onRequestConfirmation,
    record,
  });

  return (
    <>
      <div className="flex items-center gap-2 lg:hidden">
        <ModuleActionMenu items={actions} label="Status actions" />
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

function createBeginningBalanceStatusActionItems({
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: BeginningBalanceUploaderConfirmationAction) => void;
  record?: BeginningBalanceUploaderRecord | null;
}) {
  const status = record?.status ?? BeginningBalanceUploaderStatuses.Draft;
  const isPosted = status === BeginningBalanceUploaderStatuses.Posted;
  const isCancelled = status === BeginningBalanceUploaderStatuses.Cancelled;

  const actions: ModuleActionMenuItem[] = [
    {
      disabled: isPosted || isCancelled,
      icon: CheckCircle,
      label: "Post",
      onSelect: () => onRequestConfirmation("approve"),
      type: "button",
    },
    {
      disabled: isCancelled,
      icon: Ban,
      label: "Cancel",
      onSelect: () => onRequestConfirmation("cancel"),
      tone: "danger",
      type: "button",
    },
  ];

  return actions;
}

function HeaderActionButton({
  action,
}: {
  action: Extract<ModuleActionMenuItem, { type: "button" }>;
}) {
  const Icon = action.icon;
  const className = getStatusActionButtonClassName(action);

  return (
    <button
      type="button"
      disabled={action.disabled}
      onClick={action.onSelect}
      className={className}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {action.label}
    </button>
  );
}

function getStatusActionButtonClassName(
  action: Extract<ModuleActionMenuItem, { type: "button" }>,
) {
  if (action.label === "Post") {
    return moduleStatusActionClassNames.approve;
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
