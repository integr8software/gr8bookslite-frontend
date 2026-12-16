import type { ReactNode } from "react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type AccountingSetupStepFooterProps = {
  onBack?: () => void;
  onSkip?: () => void;
  skipLabel?: string;
  /** Outside a step card (Default Accounts): its own border and corners instead of the card's edge. */
  bare?: boolean;
  children?: ReactNode;
};

/** Back on the left; Skip and the step's main action on the right. Stays in view while long steps scroll. */
export function AccountingSetupStepFooter({ onBack, onSkip, skipLabel = "Skip this step", bare = false, children }: AccountingSetupStepFooterProps) {
  return (
    <div
      data-spotlight-id="accounting-setup-step-footer"
      className={joinClasses(
        // -bottom-4 offsets the py-4 of the scrolling <main> (AppShell), so no rows show below the bar.
        "sticky -bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 bg-white py-3",
        bare ? "rounded-xl border border-black/10 px-4 shadow-sm sm:px-6" : "-mx-4 mt-4 border-t border-black/10 px-4 sm:-mx-6 sm:px-6",
      )}
    >
      <div>
        {onBack && (
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
            Back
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
    </div>
  );
}
