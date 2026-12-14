import { CheckCircle2, CircleAlert, CircleMinus } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import {
  AccountingSetupCardClassName,
  StandardChartStep,
  StandardRecordGroupLabels,
  StandardRecordGroupSteps,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";
import { ReviewStep } from "@gr8books/frontend/products/books/ui/accounting-setup/ReviewStep";

type SummaryRow = { label: string; value: string; state: "done" | "missing" | "none"; step: number | null };

/** Standard chart: read-only summary of every step; changes are made on the step itself. */
export function StandardReviewStep({ wizard }: { wizard: AccountingSetupWizard }) {
  const { status, result } = wizard;
  if (!status) return null;
  // After Finish the shared result card shows what was created.
  if (result) return <ReviewStep wizard={wizard} />;

  const missing = status.missingRoles.length > 0;
  const missingLabels = wizard.missingDefaultAccounts;
  const groupsReady = !wizard.standardRecordGroupsLoading && !wizard.standardRecordGroupsError;
  const summary: SummaryRow[] = [
    { label: "Chart of Accounts", value: `${status.chartAccountCount} accounts created`, state: status.chartAccountCount > 0 ? "done" : "missing", step: null },
    {
      label: "Default Accounts",
      value: missingLabels === null ? "Checking..." : missingLabels.length > 0 ? `Still required: ${missingLabels.join(", ")}` : "All required accounts set",
      state: missingLabels !== null && missingLabels.length === 0 ? "done" : "missing",
      step: StandardChartStep.defaultAccounts,
    },
    ...StandardRecordGroupSteps.map((group, index) => {
      const total = wizard.standardRecordGroups.find((item) => item.group === group)?.names.length ?? 0;
      const count = wizard.selectedRecordNames(group).length;
      return {
        label: StandardRecordGroupLabels[group],
        value: !groupsReady ? "Loading..." : count === 0 ? "None will be added" : `${count} of ${total} will be added`,
        state: count === 0 ? ("none" as const) : ("done" as const),
        step: StandardChartStep.firstGroup + index,
      };
    }),
    { label: "Bank Accounts", value: `${wizard.importedCounts.banks} saved`, state: wizard.importedCounts.banks > 0 ? "done" : "none", step: StandardChartStep.bankAccounts },
    { label: "Parties", value: `${wizard.importedCounts.parties} saved`, state: wizard.importedCounts.parties > 0 ? "done" : "none", step: StandardChartStep.parties },
  ];

  return (
    <div className={AccountingSetupCardClassName}>
      <h2 className="text-xl font-semibold">Review and finish</h2>
      <p className="mt-1 text-sm text-black/70">Check the summary. To change something, open its step. You can change everything later in each module.</p>

      {wizard.standardRecordGroupsError && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-red-700">
          {getApiErrorMessage(wizard.standardRecordGroupsError, "Could not load the default records.")}
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={wizard.retryStandardRecordGroups}>
            Try again
          </button>
        </div>
      )}

      <ul className="mt-4 divide-y divide-black/10 rounded-xl border border-black/10">
        {summary.map((item) => (
          <li key={item.label} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
            {item.state === "done" ? (
              <CheckCircle2 aria-hidden className="size-5 text-emerald-600" />
            ) : item.state === "missing" ? (
              <CircleAlert aria-hidden className="size-5 text-red-600" />
            ) : (
              <CircleMinus aria-hidden className="size-5 text-black/30" />
            )}
            <span className="min-w-56 font-semibold">{item.label}</span>
            <span className={joinClasses("flex-1", item.state === "missing" ? "text-red-700" : "text-black/70")}>{item.value}</span>
            {item.step !== null && (
              <button type="button" className="text-sm font-medium text-black underline" onClick={() => wizard.goToStep((item.step ?? 0) + 1)}>
                Review
              </button>
            )}
          </li>
        ))}
      </ul>

      <AccountingSetupStepFooter onBack={() => wizard.setStep(StandardChartStep.parties)}>
        <button type="button" className={moduleHeaderActionClassNames.primary} // Finish waits for the record list, so it never closes setup with no groups by accident.
          disabled={Boolean(wizard.busy) || missing || !groupsReady}
          onClick={() => void wizard.finish()}>
          {wizard.busy === "finish" ? "Finishing..." : "Finish setup"}
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
