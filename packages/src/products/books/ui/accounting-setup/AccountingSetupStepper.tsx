import { Fragment } from "react";
import { Check } from "lucide-react";
import { moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type AccountingSetupStepperProps = {
  steps: ReadonlyArray<{ label: string; issue: string | null; canOpen: boolean }>;
  currentIndex: number;
  onSelect: (index: number) => void;
};

export function AccountingSetupStepper({ steps, currentIndex, onSelect }: AccountingSetupStepperProps) {
  return (
    <ol aria-label="Setup steps" className="flex items-center gap-3 border border-black/10 bg-white px-4 py-3 text-black sm:px-6">
      {steps.map(({ label, issue, canOpen }, index) => {
        const current = index === currentIndex;
        const done = index < currentIndex && !issue;
        return (
          <Fragment key={label}>
            {index > 0 && <li aria-hidden className={joinClasses("h-px min-w-4 flex-1", index <= currentIndex ? moduleAccentClassNames.solidBackground : "bg-black/20")} />}
            <li aria-current={current ? "step" : undefined}>
              <button
                type="button"
                disabled={!canOpen}
                aria-label={`Step ${index + 1}: ${label}${issue ? `, ${issue}` : done ? ", done" : ""}`}
                className="flex items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 enabled:hover:underline"
                onClick={() => onSelect(index)}
              >
                <span
                  className={joinClasses(
                    "flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                    current ? joinClasses("border-[var(--skyblue)]", moduleAccentClassNames.solidBackground, moduleAccentClassNames.solidContrastText) : issue ? "border-amber-500 bg-amber-50 text-amber-900" : done ? "border-emerald-600 text-emerald-700" : "border-black/30 text-black/70",
                  )}
                >
                  {done ? <Check aria-hidden className="size-4" /> : index + 1}
                </span>
                <span className={joinClasses("grid", !current && "hidden sm:grid")}>
                  <span className={joinClasses("text-sm", current ? "font-bold" : "font-medium text-black/80")}>{label}</span>
                  {issue && <span className="text-xs font-medium text-amber-700">{issue}</span>}
                </span>
              </button>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
