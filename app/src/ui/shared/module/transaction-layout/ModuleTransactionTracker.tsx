import Link from "next/link";
import { ClipboardList, FileText, ReceiptText, ShoppingCart, WalletCards, ChevronRight, type LucideIcon } from "lucide-react";

export type ModuleTransactionTrackerStep = {
  code: string;
  label: string;
  documentNo?: string | null;
  href?: string;
};

type ModuleTransactionTrackerProps = {
  steps: ModuleTransactionTrackerStep[];
  currentStep: string;
  label?: string;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
};

const stepIcons: Record<string, LucideIcon> = {
  PR: ClipboardList,
  PO: ShoppingCart,
  APV: FileText,
  DV: WalletCards,
  CV: WalletCards,
  PCV: ReceiptText,
  PCR: ClipboardList,
  RF: ReceiptText,
  RFR: ClipboardList,
  "DV/CV": WalletCards,
};

export function ModuleTransactionTracker({ steps, currentStep, label = "Transaction workflow", onStepClick }: ModuleTransactionTrackerProps) {
  return (
    <nav
      aria-label={label}
      className="overflow-x-auto rounded-lg border border-slate-200/90 bg-white p-2 shadow-[0_2px_8px_rgba(33,39,56,0.04)]"
    >
      <ol className="flex min-w-[44rem] items-center gap-1">
        {steps.map((step, index) => {
          const isCurrent = step.code === currentStep;
          const Icon = stepIcons[step.code] ?? FileText;
          const content = (
            <>
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${
                  isCurrent ? "bg-skyblue text-white" : "border border-slate-200 bg-white text-darknavy/70"
                }`}
              >
                <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-bold leading-tight text-darknavy">{step.documentNo || step.code}</span>
                <span className="truncate text-xs leading-tight text-darknavy/65">{step.label}</span>
              </span>
            </>
          );
          const activeShape = isCurrent
            ? index === 0
              ? "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%)"
              : "polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%, 12px 50%)"
            : undefined;
          const stepClasses = `relative flex min-w-0 flex-1 items-center gap-3 px-5 py-2 ${
            isCurrent ? "bg-skyblue/12" : "rounded-md"
          } ${step.href ? "cursor-pointer transition hover:bg-skyblue/8" : ""}`;

          return (
            <li key={step.code} className="flex min-w-0 flex-1 items-center gap-1">
              {onStepClick ? (
                <button
                  type="button"
                  aria-current={isCurrent ? "step" : undefined}
                  className={`${stepClasses} text-left`}
                  style={activeShape ? { clipPath: activeShape } : undefined}
                  onClick={() => onStepClick(step)}
                >
                  {content}
                </button>
              ) : step.href ? (
                <Link
                  href={step.href}
                  aria-current={isCurrent ? "step" : undefined}
                  className={stepClasses}
                  style={activeShape ? { clipPath: activeShape } : undefined}
                >
                  {content}
                </Link>
              ) : (
                <div
                  aria-current={isCurrent ? "step" : undefined}
                  className={stepClasses}
                  style={activeShape ? { clipPath: activeShape } : undefined}
                >
                  {content}
                </div>
              )}
              {index < steps.length - 1 ? <ChevronRight className="h-5 w-5 shrink-0 text-darknavy/55" aria-hidden="true" /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
