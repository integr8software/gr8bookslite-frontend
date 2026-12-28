import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

/** A list that could not load, with its way forward. The tutorial opens on it (accounting-setup-step-problem). */
export function SetupLoadError({ error, fallback, onRetry }: { error: unknown; fallback: string; onRetry: () => void }) {
  return (
    <div role="alert" data-spotlight-id="accounting-setup-step-problem" className="flex flex-wrap items-center gap-3 text-sm text-red-700">
      {getApiErrorMessage(error, fallback)}
      <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
