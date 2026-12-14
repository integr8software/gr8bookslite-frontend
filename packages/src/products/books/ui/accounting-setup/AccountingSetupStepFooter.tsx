import type { ReactNode } from "react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

type AccountingSetupStepFooterProps = {
  onBack?: () => void;
  onSkip?: () => void;
  skipLabel?: string;
  children?: ReactNode;
};

/** Back on the left; Skip and the step's main action on the right. Stays in view while long previews scroll. */
export function AccountingSetupStepFooter({ onBack, onSkip, skipLabel = "Skip this step", children }: AccountingSetupStepFooterProps) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
      <div>
        {onBack && (
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onBack}>
            Back
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {onSkip && (
          <button type="button" className="text-sm font-medium text-darknavy/70 underline" onClick={onSkip}>
            {skipLabel}
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
