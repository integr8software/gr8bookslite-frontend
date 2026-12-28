import { CheckCircle2, Sparkles, Upload } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import { AccountingSetupCardClassName, OwnChartIncludes, StandardChartIncludes } from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";

/** Step 1 before a chart exists: each card has its own Choose button (user decision 2026-12-22). */
export function ChartChoiceStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const choices = [
    {
      spotlightId: "accounting-setup-standard",
      icon: Sparkles,
      iconClassName: "bg-skyblue/15",
      badge: "Quickest · ready-made chart",
      badgeClassName: "bg-emerald-50 text-emerald-700",
      title: "Use the standard Chart of Accounts",
      description: "A ready-made chart that fits most businesses. Everything is filled in for you, and you can edit it later.",
      includes: StandardChartIncludes,
      buttonLabel: wizard.busy === "standard" ? "Creating..." : "Choose",
      onChoose: () => void wizard.chooseStandardChart(),
    },
    {
      spotlightId: "accounting-setup-own",
      icon: Upload,
      iconClassName: "bg-black/5",
      badge: "Guided · your own file",
      badgeClassName: "bg-black/5 text-black/70",
      title: "Use my own Chart of Accounts",
      description: "Bring your chart from any Excel file, even an export from your old system, and keep your account codes.",
      includes: OwnChartIncludes,
      buttonLabel: "Choose",
      onChoose: wizard.chooseOwnChart,
    },
  ];

  return (
    <div className="grid gap-2">
      <h2 className="text-lg font-semibold text-black">How would you like to start?</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {choices.map(({ icon: Icon, ...choice }) => (
          <div key={choice.title} className={`${AccountingSetupCardClassName} flex flex-col gap-4`} data-spotlight-id={choice.spotlightId}>
            <div className="flex items-start justify-between gap-3">
              <span className={joinClasses("flex size-12 items-center justify-center text-black", choice.iconClassName)}>
                <Icon aria-hidden className="size-6" />
              </span>
              <span className={joinClasses("px-3 py-1 text-xs font-semibold", choice.badgeClassName)}>{choice.badge}</span>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-black">{choice.title}</h3>
              <p className="mt-1 text-sm text-black/70">{choice.description}</p>
            </div>
            <ul className="grid gap-2 text-sm text-black">
              {choice.includes.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
            <button
              type="button"
              aria-label={`${choice.buttonLabel}: ${choice.title}`}
              className={`${moduleHeaderActionClassNames.primary} mt-auto w-full`}
              disabled={Boolean(wizard.busy)}
              onClick={choice.onChoose}
            >
              {choice.buttonLabel}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
