"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCw, Save } from "lucide-react";
import {
  BankReconciliationHref,
} from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationConstants";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { useBankReconciliationFormPage } from "@gr8books/frontend/products/books/hooks/cash-receipts/bank-reconciliation/useBankReconciliationFormPage";
import {
  AppAdvancedDropdown,
  type AppAdvancedDropdownOption,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { BankReconciliationPostedDeposits } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationPostedDeposits";
import { BankReconciliationBalanceSummary } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationBalanceSummary";
import { BankReconciliationLedgerSources } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationLedgerSources";
import { BankReconciliationStatementPreview } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationStatementPreview";
import { BankReconciliationCheckingSection } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationCheckingSection";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { BankReconciliationNotFound } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationNotFound";
import { isActiveStatus } from "@gr8books/frontend/shared/utils/status.util";

const fieldClassName =
  "app-data-entry-field h-10 min-w-0 w-full rounded-md border border-darknavy/15 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/50 focus:bg-white focus:ring-2 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const readOnlyFieldClassName = `${fieldClassName} !bg-darknavy/5 text-darknavy/70`;
const errorClassName = "mt-1 block text-xs font-semibold text-coralpink";

export function BankReconciliationFormPage() {
  const page = useBankReconciliationFormPage();
  const { banks, refreshBanks, isRefreshing: isBanksRefreshing } = useBankAccountsStore();
  const [isBankBalanceEntered, setIsBankBalanceEntered] = useState(false);
  useEffect(() => setIsBankBalanceEntered(false), [page.values.bankId, page.values.endingDate]);
  const [saveAction, setSaveAction] = useState<{ canSave: boolean; isSaving: boolean; requestSave: () => void }>({ canSave: false, isSaving: false, requestSave: () => undefined });
  const handleSaveStateChange = useCallback((canSave: boolean, isSaving: boolean, requestSave: () => void) => {
    setSaveAction({ canSave, isSaving, requestSave });
  }, []);

  const bankOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const active = banks
      .filter((b) => isActiveStatus(b.status))
      .map((b) => ({
        value: b.id,
        label: b.accountNumber,
        name: `${b.bankName} - ${b.branch}`,
        description: `${b.accountTitle} (${b.accountCode})`,
        selectedDetails: `${b.bankName} - ${b.branch} [${b.accountNumber}]`,
      }));

    if (page.values.bankId && !active.some((opt) => opt.value === page.values.bankId)) {
      active.push({
        value: page.values.bankId,
        label: page.values.bankId,
        name: page.values.bankName || page.values.bankId,
        description: "Current record bank value",
        selectedDetails: page.values.bankName || page.values.bankId,
      });
    }

    return active;
  }, [banks, page.values.bankId, page.values.bankName]);

  const title = "Import Bank Statement";

  if (page.needsRecord && !page.isRecordLoading && !page.existingRecord) {
    return <BankReconciliationNotFound />;
  }

  return (
    <>
      <form onSubmit={(event) => event.preventDefault()} className="grid gap-5">
        <ModuleHeader
          variant="panel"
          titleAs="h1"
          title={title}
        description="Choose a bank and cutoff date, then import a statement to reconcile it against live book transactions."
        eyebrow="Bank Reconciliation"
          actionsClassName="items-center gap-1"
          actions={
            <>
              <Link href={BankReconciliationHref} className={moduleHeaderActionClassNames.secondary}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              <button type="button" disabled={!saveAction.canSave || page.isReadonly} onClick={saveAction.requestSave} className={`${moduleHeaderActionClassNames.primary} disabled:cursor-not-allowed disabled:opacity-50`} title={saveAction.canSave ? "Save the reviewed bank statement" : "Upload a valid statement and wait for live matching before saving"}>
                <Save className="h-4 w-4" aria-hidden="true" />
                {saveAction.isSaving ? "Saving SOA…" : "Save SOA"}
              </button>
            </>
          }
        />

        <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <TransactionSection number={1} title="Reconciliation Information">
            <div className="grid min-w-0 gap-4 md:grid-cols-2">
              <FieldShell controlId="bank-recon-bank-id" label="Bank" error={page.errors.bankId} isRequired layout="stacked">
                <div className="flex items-center gap-1.5">
                  <AppAdvancedDropdown
                    id="bank-recon-bank-id"
                    className="min-w-0 flex-1"
                    value={page.values.bankId}
                    options={bankOptions}
                    placeholder="Select Bank"
                    searchPlaceholder="Search bank or account number..."
                    readOnly={page.isReadonly}
                    onChange={(val) => {
                      const selected = banks.find((b) => b.id === String(val));
                      page.selectBankAccount(selected ?? null);
                    }}
                  />
                  <button
                    type="button"
                    onClick={refreshBanks}
                    disabled={isBanksRefreshing || page.isReadonly}
                    className="inline-flex h-10 shrink-0 items-center gap-1 rounded-md bg-skyblue px-3 text-sm font-semibold text-white transition hover:bg-skyblue/90 disabled:opacity-50"
                  >
                    <RotateCw className={`h-3.5 w-3.5 ${isBanksRefreshing ? "animate-spin" : ""}`} />
                    Refresh
                  </button>
                </div>
              </FieldShell>
              <TextField
                label="Account Code"
                name="accountCode"
                value={page.values.accountCode}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
                layout="stacked"
              />
              <TextField
                label="Account Title"
                name="accountTitle"
                value={page.values.accountTitle}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
                layout="stacked"
              />
              <TextField
                label="BR Date"
                name="endingDate"
                type="date"
                value={page.values.endingDate}
                disabled={page.isReadonly}
                isRequired
                onChange={page.handleInputChange}
                layout="stacked"
              />
            </div>
          </TransactionSection>
          <BankReconciliationBalanceSummary
            bankId={page.values.bankId}
            endingDate={page.values.endingDate}
            bankBalance={page.values.bankBalance}
            isBankBalanceEntered={isBankBalanceEntered}
            onBankBalanceChange={(value) => { page.updateHeaderField("bankBalance", value); setIsBankBalanceEntered(true); }}
          />
        </div>

        <BankReconciliationPostedDeposits number={3} bankId={page.values.bankId} endingDate={page.values.endingDate} />

        <BankReconciliationLedgerSources
          number={4}
          bankId={page.values.bankId}
          endingDate={page.values.endingDate}
          currentBookBalance={page.values.bookBalance}
          onBookBalanceLoaded={page.mode === "add" ? (bookBalance) => page.updateHeaderField("bookBalance", bookBalance) : undefined}
        />

        <div id="bank-recon-soa">
          <BankReconciliationStatementPreview
            number={5}
            bankId={page.values.bankId}
            endingDate={page.values.endingDate}
            bankBalance={page.values.bankBalance}
            isBankBalanceEntered={isBankBalanceEntered}
            isReadonly={page.isReadonly}
            onSaveStateChange={handleSaveStateChange}
          />
        </div>
        <BankReconciliationCheckingSection bankId={page.values.bankId} endingDate={page.values.endingDate} />

      </form>
    </>
  );
}

type TextFieldProps = {
  disabled: boolean;
  error?: string;
  isRequired?: boolean;
  label: string;
  name: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  value: string;
  type?: string;
  min?: string;
  readOnly?: boolean;
  step?: string;
  inputClassName?: string;
  layout?: "row" | "stacked";
};

function TextField({
  disabled,
  error,
  inputClassName,
  isRequired = false,
  layout = "row",
  label,
  min,
  name,
  onChange,
  readOnly = false,
  step,
  type = "text",
  value,
}: TextFieldProps) {
  const controlId = `bank-recon-${name}`;

  return (
    <FieldShell controlId={controlId} error={error} isRequired={isRequired} layout={layout} label={label}>
      <input
        id={controlId}
        className={`${readOnly ? readOnlyFieldClassName : fieldClassName} ${inputClassName || ""}`}
        disabled={disabled}
        min={min}
        name={name}
        onChange={onChange}
        readOnly={readOnly}
        step={step}
        type={type}
        value={value}
      />
    </FieldShell>
  );
}

function FieldShell({
  children,
  controlId,
  error,
  isRequired = false,
  label,
  layout = "row",
}: {
  children: React.ReactNode;
  controlId?: string;
  error?: string;
  isRequired?: boolean;
  label: string;
  layout?: "row" | "stacked";
}) {
  return (
    <div
      className={layout === "stacked" ? "grid min-w-0 gap-1.5" : "grid min-w-0 gap-1.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-start"}
    >
      {controlId ? (
        <label htmlFor={controlId} className={`${layout === "row" ? "pt-2" : ""} text-sm font-semibold text-darknavy`}>
          {label}
          {isRequired ? <span className="ml-1 text-coralpink">*</span> : null}
        </label>
      ) : (
        <span className={`${layout === "row" ? "pt-2" : ""} text-sm font-semibold text-darknavy`}>
          {label}
          {isRequired ? <span className="ml-1 text-coralpink">*</span> : null}
        </span>
      )}
      <div className="min-w-0">
        {children}
        {error ? <span className={errorClassName}>{error}</span> : null}
      </div>
    </div>
  );
}
