import type { ChangeEventHandler, FormEventHandler } from "react";
import { RefreshCw, Save, Settings2 } from "lucide-react";
import {
  TransactionNumberInputModeOptions,
  TransactionNumberScopeOptions,
} from "@gr8books/frontend/products/books/constants/system-administration/transaction-number-setup/TransactionNumberSetupConstants";
import type {
  TransactionNumberSetupFormErrors,
  TransactionNumberSetupFormValues,
  TransactionNumberSetupRecord,
} from "@gr8books/frontend/products/books/types/system-administration/transaction-number-setup/TransactionNumberSetupTypes";
import { TransactionNumberSetupBranchPicker } from "@gr8books/frontend/products/books/ui/system-administration/transaction-number-setup/TransactionNumberSetupBranchPicker";
import { TransactionNumberSetupEditorSkeleton } from "@gr8books/frontend/products/books/ui/system-administration/transaction-number-setup/TransactionNumberSetupEditorSkeleton";
import {
  TransactionNumberSetupField,
  transactionNumberFieldClassName,
  transactionNumberPrimaryButtonClassName,
} from "@gr8books/frontend/products/books/ui/system-administration/transaction-number-setup/TransactionNumberSetupUi";

type TransactionNumberSetupEditorProps = {
  branchOptions: Array<{ code: string; id: string; name: string }>;
  errors: TransactionNumberSetupFormErrors;
  isLoading: boolean;
  isMutating: boolean;
  actualNextNumberPreview: string;
  nextNumberPreview: string;
  selectedSetup?: TransactionNumberSetupRecord;
  values: TransactionNumberSetupFormValues;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onReset: () => void;
  onStartingNumberBlur: () => void;
  onToggleBranch: (branchId: string) => void;
};

export function TransactionNumberSetupEditor({
  branchOptions,
  errors,
  isLoading,
  isMutating,
  actualNextNumberPreview,
  nextNumberPreview,
  selectedSetup,
  values,
  onInputChange,
  onSubmit,
  onReset,
  onStartingNumberBlur,
  onToggleBranch,
}: TransactionNumberSetupEditorProps) {
  if (isLoading) {
    return <TransactionNumberSetupEditorSkeleton />;
  }

  if (!selectedSetup) {
    return (
      <div className="flex min-h-96 items-center justify-center p-6 text-sm font-medium text-darknavy/55">
        Select a module to configure its numbering.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid min-h-0 content-start gap-4 bg-offwhite/25 p-4 lg:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-darknavy/10 pb-4">
        <div className="min-w-0">
          <h2 className="truncate text-xl font-semibold tracking-tight text-darknavy">{selectedSetup.moduleName}</h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            <span className="rounded-md border border-skyblue/15 bg-skyblue/8 px-2 py-0.5 text-skyblue">{selectedSetup.moduleCode}</span>
            <span className="rounded-md border border-darknavy/8 bg-offwhite/60 px-2 py-0.5 text-darknavy/65">
              {values.inputMode} numbering
            </span>
            <span className="rounded-md border border-darknavy/8 bg-offwhite/60 px-2 py-0.5 text-darknavy/55">
              {values.scope === "all" ? "All branches" : "Separate per branch"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isLoading || isMutating || Boolean(errors.startingNumber)}
            onClick={onReset}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-darknavy/15 bg-white px-4 text-sm font-semibold text-darknavy transition hover:bg-offwhite disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reset Sequence
          </button>
          <button type="submit" disabled={isLoading || isMutating} className={transactionNumberPrimaryButtonClassName}>
            {isMutating ? (
              <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Update Setup
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <TransactionNumberSetupNumberingSection
          companyWideOnly={!selectedSetup.branchScoped}
          actualNextNumberPreview={actualNextNumberPreview}
          errors={errors}
          nextNumberPreview={nextNumberPreview}
          values={values}
          onInputChange={onInputChange}
          onStartingNumberBlur={onStartingNumberBlur}
        />

        {selectedSetup.branchScoped && <TransactionNumberSetupBranchPicker
          branchOptions={branchOptions}
          scope={values.scope}
          selectedBranchIds={values.branchIds}
          onToggleBranch={onToggleBranch}
        />}
      </div>
    </form>
  );
}

function TransactionNumberSetupNumberingSection({
  companyWideOnly,
  actualNextNumberPreview,
  errors,
  nextNumberPreview,
  values,
  onInputChange,
  onStartingNumberBlur,
}: {
  companyWideOnly: boolean;
  actualNextNumberPreview: string;
  errors: TransactionNumberSetupFormErrors;
  nextNumberPreview: string;
  values: TransactionNumberSetupFormValues;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onStartingNumberBlur: () => void;
}) {
  const isManualMode = values.inputMode === "Manual";

  return (
    <section className="rounded-lg border border-darknavy/10 bg-white shadow-sm shadow-darknavy/5">
      <div className="flex items-center gap-2 border-b border-darknavy/10 px-4 py-3">
        <Settings2 className="h-4 w-4 text-darknavy/55" aria-hidden="true" />
        <h3 className="text-base font-semibold text-darknavy">Numbering Details</h3>
      </div>
      <div className="grid gap-4 p-4 md:grid-cols-2">
        <TransactionNumberSetupField label="Branches" error={errors.branchIds}>
          <select
            name="scope"
            value={values.scope}
            disabled={companyWideOnly}
            onChange={onInputChange}
            onBlur={onStartingNumberBlur}
            className={transactionNumberFieldClassName}
          >
            {TransactionNumberScopeOptions.filter((option) => !companyWideOnly || option.value === "all").map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </TransactionNumberSetupField>
        <TransactionNumberSetupField label="Mode" error={errors.inputMode}>
          <select name="inputMode" value={values.inputMode} onChange={onInputChange} className={transactionNumberFieldClassName}>
            {TransactionNumberInputModeOptions.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </TransactionNumberSetupField>
        <TransactionNumberSetupField label="Prefix" error={errors.prefix}>
          <input
            name="prefix"
            value={values.prefix}
            onChange={onInputChange}
            disabled={isManualMode}
            className={`${transactionNumberFieldClassName} font-mono`}
          />
        </TransactionNumberSetupField>
        <TransactionNumberSetupField label="Suffix" error={errors.suffix}>
          <input
            name="suffix"
            value={values.suffix}
            onChange={onInputChange}
            disabled={isManualMode}
            className={`${transactionNumberFieldClassName} font-mono`}
          />
        </TransactionNumberSetupField>
        <TransactionNumberSetupField label="Digit" error={errors.padding}>
          <input
            name="padding"
            inputMode="numeric"
            pattern="[0-9]*"
            value={values.padding}
            onChange={onInputChange}
            disabled={isManualMode}
            className={transactionNumberFieldClassName}
          />
        </TransactionNumberSetupField>
        <TransactionNumberSetupField label="Start Record" error={errors.startingNumber}>
          <input
            name="startingNumber"
            inputMode="numeric"
            pattern="[0-9]*"
            value={values.startingNumber}
            onChange={onInputChange}
            disabled={isManualMode}
            className={transactionNumberFieldClassName}
          />
          <p className="text-xs text-darknavy/55">Used for the initial or reset value. Existing numbering will not move backward.</p>
        </TransactionNumberSetupField>
        <TransactionNumberSetupField label="Start Record Preview" className="md:col-span-2">
          <div className="flex min-h-11 items-center rounded-md border border-darknavy/15 bg-offwhite/65 px-3 text-sm font-semibold text-darknavy">
            {nextNumberPreview}
          </div>
          {values.inputMode === "Auto" && actualNextNumberPreview !== nextNumberPreview ? (
            <p className="text-xs text-amber-700">
              Actual next number is {actualNextNumberPreview}. Use Reset Sequence to apply the Start Record.
            </p>
          ) : null}
        </TransactionNumberSetupField>
      </div>
    </section>
  );
}
