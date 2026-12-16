import { Check, type LucideIcon } from "lucide-react";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type AccountingSetupStepperProps = {
  labels: readonly string[];
  /** One icon per label, shown on the step card. */
  icons: readonly LucideIcon[];
  /** Index of the current step in labels. */
  currentIndex: number;
  /** What a step still needs, one per label; null when nothing is missing. */
  issues?: readonly (string | null)[];
  /** Whether the user can open a step from here, back or forward. */
  canSelect?: (index: number) => boolean;
  onSelect?: (index: number) => void;
};

type StepState = "done" | "current" | "upcoming" | "attention";

/** Numbered progress line with one card per step below it. Circles and cards open their step. */
export function AccountingSetupStepper({ labels, icons, currentIndex, issues, canSelect, onSelect }: AccountingSetupStepperProps) {
  return (
    <div className="overflow-x-auto pb-2" data-spotlight-id="accounting-setup-steps">
      {/* About 8rem per step, so a long stepper scrolls instead of squeezing its cards. */}
      <ol
        className="grid gap-3 px-1 pt-1"
        style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))`, minWidth: `max(60rem, ${labels.length * 8}rem)` }}
        aria-label="Setup steps"
      >
        {labels.map((label, index) => {
          const issue = issues?.[index] ?? null;
          const state: StepState =
            index === currentIndex ? "current" : issue ? "attention" : index < currentIndex ? "done" : "upcoming";
          const selectable = Boolean(onSelect) && (canSelect?.(index) ?? false);
          const Icon = icons[index];
          const isLast = index === labels.length - 1;
          const goTo = selectable ? () => onSelect?.(index) : undefined;
          const goToLabel = `Go to ${label}`;

          const circle = (
            <span
              className={joinClasses(
                "relative flex size-11 items-center justify-center rounded-full text-sm font-semibold shadow-sm transition",
                state === "done" && "bg-emerald-500 text-white",
                state === "current" && "bg-black text-white ring-4 ring-skyblue/25",
                state === "attention" && "bg-amber-500 text-white",
                state === "upcoming" && "border-2 border-black/15 bg-white text-black/60",
                selectable && "group-hover:scale-105",
              )}
            >
              {state === "done" ? <Check aria-hidden className="size-5" /> : state === "attention" ? "!" : String(index + 1).padStart(2, "0")}
            </span>
          );

          const card = (
            <div
              className={joinClasses(
                "flex h-full min-h-36 flex-col gap-3 rounded-xl border bg-white p-4 text-left text-black shadow-sm transition",
                state === "current" && "border-black ring-4 ring-skyblue/20",
                state === "attention" && "border-amber-400",
                (state === "done" || state === "upcoming") && "border-black/10",
                state === "upcoming" && "bg-white/70 shadow-none",
                selectable && "hover:-translate-y-0.5 hover:shadow-md",
              )}
            >
              {Icon ? (
                <span
                  className={joinClasses(
                    "flex size-10 items-center justify-center rounded-lg",
                    state === "done" && "bg-emerald-50 text-emerald-700",
                    state === "current" && "bg-skyblue/15 text-black",
                    state === "attention" && "bg-amber-50 text-amber-700",
                    state === "upcoming" && "bg-black/5 text-black/60",
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                </span>
              ) : null}
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black/50">
                Step {index + 1}
                {state === "done" ? " · Done" : state === "current" ? " · Now" : ""}
              </span>
              <span className={joinClasses("text-base font-semibold leading-snug", state === "upcoming" ? "text-black/70" : "text-black")}>{label}</span>
              {issue ? <span className="text-xs font-medium text-amber-700">{issue}</span> : null}
            </div>
          );

          return (
            <li key={label} aria-current={state === "current" ? "step" : undefined} className="flex flex-col gap-4">
              <div className="relative flex items-center justify-center">
                {/* Line to the next step; filled once this step is passed. */}
                {!isLast && (
                  <span
                    aria-hidden
                    className={joinClasses(
                      "absolute left-1/2 top-1/2 h-1 w-[calc(100%+0.75rem)] -translate-y-1/2 rounded-full",
                      index < currentIndex ? "bg-emerald-500" : "bg-black/10",
                    )}
                  />
                )}
                {goTo ? (
                  <button
                    type="button"
                    title={goToLabel}
                    aria-label={goToLabel}
                    className="group relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/40"
                    onClick={goTo}
                  >
                    {circle}
                  </button>
                ) : (
                  circle
                )}
              </div>
              {goTo ? (
                <button
                  type="button"
                  title={goToLabel}
                  className="h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/40"
                  onClick={goTo}
                >
                  {card}
                </button>
              ) : (
                card
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
