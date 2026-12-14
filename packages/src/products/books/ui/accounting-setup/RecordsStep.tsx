import { Sparkles, Upload } from "lucide-react";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  AccountingSetupCardClassName,
  OwnChartStep,
  SetupRecordKinds,
} from "@gr8books/frontend/products/books/constants/accounting-setup/AccountingSetupConstants";
import type { AccountingSetupWizard } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupWizard";
import { AccountingSetupStepFooter } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupStepFooter";

export function RecordsStep({ wizard }: { wizard: AccountingSetupWizard }) {
  return (
    <div className={AccountingSetupCardClassName}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Records to create</h2>
          <p className="mt-1 text-sm text-darknavy/70">
            {wizard.recommendationsLoading
              ? "Getting suggestions from your chart..."
              : "Suggested from your chart. Untick, rename or change the account of any record. Each one posts to an existing account; no accounts are created."}
          </p>
        </div>
        <label className={`${moduleHeaderActionClassNames.secondary} cursor-pointer`}>
          <Upload aria-hidden className="size-4" />
          {wizard.busy === "records" ? "Sorting your list..." : "Upload your own list"}
          <input
            type="file"
            accept=".xlsx"
            className="sr-only"
            disabled={Boolean(wizard.busy)}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void wizard.uploadRecordList(file);
            }}
          />
        </label>
      </div>
      <p className="mt-2 text-xs text-darknavy/60">Your own list can be any Excel sheet of names (and, if you have them, account codes). AI sorts each row into the right kind.</p>

      {SetupRecordKinds.map(({ kind, title, hint, accountType }) => {
        const items = wizard.records.filter((item) => item.kind === kind);
        const accounts = wizard.postingAccounts.filter((account) => account.accountType === accountType);
        return (
          <fieldset key={kind} className="mt-5">
            <legend className="font-semibold">
              {title} <span className="text-xs font-normal text-darknavy/60">({hint}, {items.filter((item) => item.selected).length} selected)</span>
            </legend>
            {items.length === 0 && <p className="mt-1 text-sm text-darknavy/60">No suggestions.</p>}
            <div className="mt-2 grid gap-1.5">
              {items.map((item) => (
                <div key={item.key} className={`grid items-center gap-2 rounded-md border px-2 py-1.5 sm:grid-cols-[auto_1fr_1fr_auto] ${item.selected ? "border-darknavy/15" : "border-transparent opacity-60"}`}>
                  <input type="checkbox" aria-label={`Create ${item.name}`} checked={item.selected} onChange={(event) => wizard.updateRecord(item.key, { selected: event.target.checked })} />
                  <input
                    aria-label="Record name"
                    className="min-w-0 rounded border border-darknavy/15 px-2 py-1 text-sm"
                    value={item.name}
                    onChange={(event) => wizard.updateRecord(item.key, { name: event.target.value })}
                  />
                  <select
                    aria-label={`Account for ${item.name}`}
                    className="min-w-0 rounded border border-darknavy/15 px-2 py-1 text-sm"
                    value={item.accountId}
                    onChange={(event) => wizard.updateRecord(item.key, { accountId: event.target.value })}
                  >
                    {!accounts.some((account) => account.accountId === item.accountId) && <option value={item.accountId}>Account {item.accountId}</option>}
                    {accounts.map((account) => (
                      <option key={account.accountId} value={account.accountId}>
                        {account.accountCode} - {account.accountTitle}
                      </option>
                    ))}
                  </select>
                  <span className={`flex items-center gap-1 text-xs ${item.fromFile ? "text-darknavy/70" : "text-violet-700"}`}>
                    {item.fromFile ? "From your file" : <><Sparkles aria-hidden className="size-3" /> Suggested</>}
                  </span>
                </div>
              ))}
            </div>
          </fieldset>
        );
      })}

      <AccountingSetupStepFooter onBack={() => wizard.setStep(OwnChartStep.defaultAccounts)}>
        <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => wizard.setStep(OwnChartStep.bankAccounts)}>
          Continue ({wizard.selectedRecords.length} records)
        </button>
      </AccountingSetupStepFooter>
    </div>
  );
}
