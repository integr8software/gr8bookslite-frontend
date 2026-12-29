import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Save } from "lucide-react";
import { moduleHeaderActionClassNames, moduleStatusActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";

export const AccountingSetupBarContext = createContext<HTMLElement | null>(null);

export const AccountingSetupBarClassName =
  "sticky -bottom-4 z-10 -mx-3 border-t border-black/10 bg-white px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] empty:hidden sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6";

type AccountingSetupStepFooterProps = {
  wizard: AccountingSetupWizard;
  onBack?: () => void;
  onSkip?: () => void;
  skipLabel?: string;
  children?: ReactNode;
};

export function AccountingSetupStepFooter({
  wizard,
  onBack,
  onSkip,
  skipLabel = "Skip this step",
  children,
}: AccountingSetupStepFooterProps) {
  const bar = useContext(AccountingSetupBarContext);
  if (!bar) return null;
  return createPortal(
    <div data-spotlight-id="accounting-setup-step-footer" className="flex flex-wrap items-center gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
      {onBack ? (
        <button type="button" className={`${moduleHeaderActionClassNames.primary} sm:min-w-56 lg:justify-self-start`} onClick={onBack}>
          Back
        </button>
      ) : (
        <span aria-hidden className="max-lg:hidden" />
      )}
      <div className="flex flex-wrap items-center gap-3 sm:[&>button]:min-w-36">
        <button
          type="button"
          className={moduleStatusActionClassNames.undo}
          disabled={Boolean(wizard.busy)}
          onClick={wizard.requestStartOver}
        >
          Start over
        </button>
        {wizard.savingDraftAllowed && (
          <button
            type="button"
            className={moduleStatusActionClassNames.undo}
            disabled={Boolean(wizard.busy)}
            onClick={wizard.saveDraftNow}
          >
            <Save aria-hidden className="size-4" /> <span className="max-sm:sr-only">Save draft</span>
          </button>
        )}
      </div>
      <div className="ml-auto flex flex-wrap items-center gap-3 sm:[&>button]:min-w-56 lg:ml-0 lg:justify-self-end">
        {onSkip && (
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onSkip}>
            {skipLabel}
          </button>
        )}
        {children}
      </div>
    </div>,
    bar,
  );
}
