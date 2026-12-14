import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import {
  AccountingSetupCardClassName,
  StandardRecordGroupHints,
  StandardRecordGroupLabels,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import type { StandardRecordGroup } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";

/** Standard chart: one default record group, where the user ticks the records to add when setup is finished. */
export function StandardRecordGroupStep({ wizard, group }: { wizard: AccountingSetupWizard; group: StandardRecordGroup }) {
  const label = StandardRecordGroupLabels[group];
  const names = wizard.standardRecordGroups.find((item) => item.group === group)?.names ?? [];
  const selectedNames = wizard.selectedRecordNames(group);
  const allSelected = names.length > 0 && selectedNames.length === names.length;

  return (
    <div className={AccountingSetupCardClassName}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{label}</h2>
          <p className="mt-1 text-sm text-black/70">
            {StandardRecordGroupHints[group]} Ticked ones are created when you finish. You can add or change them later in their module.
          </p>
        </div>
        <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-semibold text-black/70">
          {selectedNames.length} of {names.length} selected
        </span>
      </div>

      {wizard.standardRecordGroupsError ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-red-700">
          {getApiErrorMessage(wizard.standardRecordGroupsError, "Could not load the default records.")}
          <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={wizard.retryStandardRecordGroups}>
            Try again
          </button>
        </div>
      ) : wizard.standardRecordGroupsLoading ? (
        <p className="mt-4 text-sm text-black/70">Loading default records...</p>
      ) : (
        <>
          <div className="mt-4 flex gap-4 text-sm">
            <button type="button" className="font-medium underline disabled:no-underline disabled:opacity-50" disabled={allSelected} onClick={() => wizard.toggleGroup(group, true)}>
              Select all
            </button>
            <button
              type="button"
              className="font-medium underline disabled:no-underline disabled:opacity-50"
              disabled={selectedNames.length === 0}
              onClick={() => wizard.toggleGroup(group, false)}
            >
              Clear
            </button>
          </div>
          {group === "DISBURSEMENT_TYPES" && wizard.selectedGroups.includes("CASH_ADVANCE_TYPES") && (
            <p className="mt-2 text-xs text-black/50">Clearing Disbursement Types also clears Cash Advance Types.</p>
          )}
          <ul className="mt-3 grid gap-x-6 gap-y-2 rounded-xl border border-black/10 p-4 text-sm sm:grid-cols-2 xl:grid-cols-3">
            {names.map((name) => {
              const locked = wizard.isLockedRecord(group, name);
              return (
                <li key={name}>
                  <label className={joinClasses("flex items-center gap-2", locked ? "cursor-not-allowed" : "cursor-pointer")}>
                    <input
                      type="checkbox"
                      className="size-4 accent-black"
                      checked={selectedNames.includes(name)}
                      disabled={locked}
                      onChange={(event) => wizard.toggleRecord(group, name, event.target.checked)}
                    />
                    <span>{name}</span>
                    {locked && <span className="text-xs text-black/50">(used by Cash Advance Types)</span>}
                  </label>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <AccountingSetupStepFooter onBack={() => wizard.setStep(wizard.currentStep - 1)}>
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => wizard.setStep(wizard.currentStep + 1)}>
          Continue
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
