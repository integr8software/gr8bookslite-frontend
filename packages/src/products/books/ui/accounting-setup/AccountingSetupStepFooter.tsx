import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Save } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";

/** The page's button bar element; each step puts its buttons in it, so the bar is full width whatever the step's own layout is. */
export const AccountingSetupBarContext = createContext<HTMLElement | null>(null);

/**
 * The bar itself, on the page. The negative margins and -bottom-4 offset the padding of the scrolling <main> (AppShell), so it spans
 * edge to edge with nothing below it. pr-20 keeps the buttons clear of the floating assistant button.
 */
export const AccountingSetupBarClassName =
  "sticky -bottom-4 z-10 -mx-3 border-t border-black/10 bg-white py-3 pl-4 pr-20 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] empty:hidden sm:-mx-5 sm:pl-5 lg:-mx-6 lg:pl-6";

type AccountingSetupStepFooterProps = {
  wizard: AccountingSetupWizard;
  onBack?: () => void;
  onSkip?: () => void;
  skipLabel?: string;
  children?: ReactNode;
};

/** Back, Start over and Save draft on the left; Skip and the step's main action on the right. Every step has it, always at the bottom. */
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
    <div data-spotlight-id="accounting-setup-step-footer" className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {onBack && (
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
            Back
          </button>
        )}
        {/* Deletes the saved chart, so it always asks first. */}
        <button
          type="button"
          className={moduleHeaderActionClassNames.secondary}
          disabled={Boolean(wizard.busy)}
          onClick={wizard.requestStartOver}
        >
          Start over
        </button>
        {wizard.savingDraftAllowed && (
          <button
            type="button"
            className={moduleHeaderActionClassNames.secondary}
            disabled={Boolean(wizard.busy)}
            onClick={wizard.saveDraftNow}
          >
            <Save aria-hidden className="size-4" /> <span className="max-sm:sr-only">Save draft</span>
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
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
