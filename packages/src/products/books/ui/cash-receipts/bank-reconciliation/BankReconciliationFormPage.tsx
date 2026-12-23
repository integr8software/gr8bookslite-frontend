"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Ban, RotateCw, Save } from "lucide-react";
import {
  BankReconciliationActionCopy,
  BankReconciliationHref,
  canEditBankReconciliationStatus,
} from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationConstants";
import { formatBankReconciliationAmount } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationData";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { useBankReconciliationFormPage } from "@gr8books/frontend/products/books/hooks/cash-receipts/bank-reconciliation/useBankReconciliationFormPage";
import {
  AppAdvancedDropdown,
  type AppAdvancedDropdownOption,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { BankReconciliationCheckingTable } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationCheckingTable";
import { BankReconciliationPostedDeposits } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationPostedDeposits";
import { BankReconciliationLedgerSources } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationLedgerSources";
import { BankReconciliationStatementPreview } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationStatementPreview";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { BankReconciliationNotFound } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationNotFound";
import { isActiveStatus } from "@gr8books/frontend/shared/utils/status.util";

const fieldClassName =
  "app-data-entry-field h-10 min-w-0 w-full rounded-md border border-darknavy/15 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/50 focus:bg-white focus:ring-2 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const readOnlyFieldClassName = `${fieldClassName} !bg-darknavy/5 text-darknavy/70`;
const textareaClassName =
  "app-data-entry-field min-h-20 min-w-0 w-full resize-y rounded-md border border-darknavy/15 bg-white px-3 py-2 text-sm font-medium leading-5 text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/50 focus:bg-white focus:ring-2 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const errorClassName = "mt-1 block text-xs font-semibold text-coralpink";

export function BankReconciliationFormPage() {
  const page = useBankReconciliationFormPage();
  const { banks, refreshBanks, isRefreshing: isBanksRefreshing } = useBankAccountsStore();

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

  const copy = BankReconciliationActionCopy[page.mode];
  const title =
    page.mode === "view" && page.existingRecord
      ? `View Bank Reconciliation | ${page.existingRecord.brNo}`
      : page.mode === "edit" && page.existingRecord
        ? `Edit Bank Reconciliation | ${page.existingRecord.brNo}`
        : copy.title;

  if (page.needsRecord && !page.isRecordLoading && !page.existingRecord) {
    return <BankReconciliationNotFound />;
  }

  return (
    <>
      <form onSubmit={page.handleSubmit} className="grid gap-5">
        <ModuleHeader
          variant="panel"
          titleAs="h1"
          title={title}
          description={copy.description}
          eyebrow={page.values.brNo || "Bank Reconciliation"}
          actionsClassName="items-center gap-1"
          actions={
            <>
              <Link href={BankReconciliationHref} className={moduleHeaderActionClassNames.secondary}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              {page.mode === "view" && page.existingRecord && canEditBankReconciliationStatus(page.existingRecord.status) ? (
                <Link href={`${BankReconciliationHref}/edit/${page.existingRecord.id}`} className={moduleHeaderActionClassNames.primary}>
                  Edit
                </Link>
              ) : null}
              {!page.isReadonly && page.mode !== "view" ? (
                <>
                  {page.mode === "edit" ? (
                    <button type="button" className={moduleHeaderActionClassNames.danger} onClick={() => page.setIsCancelDialogOpen(true)}>
                      <Ban className="h-4 w-4" aria-hidden="true" />
                      Cancel
                    </button>
                  ) : null}
                  <button type="submit" className={moduleHeaderActionClassNames.primary}>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save
                  </button>
                </>
              ) : null}
            </>
          }
        />

        <p className="rounded-lg border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-darknavy">
          The legacy checking tabs below contain sample or manually imported rows. They are separate from the live SOA matches and do not
          change posted Bank Deposits.
        </p>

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
                label="BR No"
                name="brNo"
                value={page.values.brNo}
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
              <TextField
                label="Status"
                name="status"
                value={page.values.status}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
                layout="stacked"
              />
              <div className="md:col-span-2">
                <TextareaField
                  label="Remarks"
                  placeholder="Enter remarks (optional)..."
                  name="remarks"
                  value={page.values.remarks || ""}
                  disabled={page.isReadonly}
                  onChange={page.handleInputChange}
                  layout="stacked"
                />
              </div>
            </div>
          </TransactionSection>

          <TransactionSection number={2} title="Balance Summary">
            <div className="grid min-w-0 gap-4 md:grid-cols-2">
              <TextField
                label="Bank Balance"
                name="bankBalance"
                type="number"
                step="0.01"
                value={String(page.values.bankBalance)}
                disabled={page.isReadonly}
                onChange={page.handleInputChange}
                inputClassName="text-right font-medium tabular-nums"
                layout="stacked"
              />
              <TextField
                label="Book Balance"
                name="bookBalance"
                type="number"
                step="0.01"
                value={String(page.values.bookBalance)}
                disabled={page.isReadonly || (page.mode === "add" && Boolean(page.values.bankId))}
                readOnly={page.mode === "add" && Boolean(page.values.bankId)}
                onChange={page.handleInputChange}
                inputClassName="text-right font-medium tabular-nums"
                layout="stacked"
              />
              <TextField
                label="Adjustment Bank Balance"
                name="adjustedBankBalance"
                value={formatBankReconciliationAmount(page.totals.adjustedBankBalance)}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
                inputClassName="text-right font-semibold tabular-nums"
                layout="stacked"
              />
              <TextField
                label="Adjustment Book Balance"
                name="adjustedBookBalance"
                value={formatBankReconciliationAmount(page.totals.adjustedBookBalance)}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
                inputClassName="text-right font-semibold tabular-nums"
                layout="stacked"
              />
              <TextField
                label="Outstanding Check"
                name="outstandingCheck"
                value={formatBankReconciliationAmount(page.totals.outstandingCheck)}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
                inputClassName="text-right font-medium tabular-nums"
                layout="stacked"
              />
              <TextField
                label="Deposit in Transit"
                name="depositInTransit"
                value={formatBankReconciliationAmount(page.totals.depositInTransit)}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
                inputClassName="text-right font-medium tabular-nums"
                layout="stacked"
              />
              <div className="rounded-md border border-darknavy/10 bg-offwhite/60 p-3 md:col-span-2">
                <TextField
                  label="Variance"
                  name="variance"
                  value={formatBankReconciliationAmount(page.totals.variance)}
                  disabled={page.isReadonly}
                  readOnly
                  onChange={page.handleInputChange}
                  inputClassName={`text-right font-bold tabular-nums ${page.totals.variance === 0 ? "!text-emerald-700 !bg-emerald-50" : "!text-coralpink !bg-coralpink/5"}`}
                  layout="stacked"
                />
              </div>
            </div>
          </TransactionSection>
        </div>

        <BankReconciliationPostedDeposits number={3} bankId={page.values.bankId} endingDate={page.values.endingDate} />

        <BankReconciliationLedgerSources
          number={4}
          bankId={page.values.bankId}
          endingDate={page.values.endingDate}
          currentBookBalance={page.values.bookBalance}
          onBookBalanceLoaded={page.mode === "add" ? (bookBalance) => page.updateHeaderField("bookBalance", bookBalance) : undefined}
        />

        <BankReconciliationStatementPreview
          number={5}
          bankId={page.values.bankId}
          endingDate={page.values.endingDate}
          isReadonly={page.isReadonly}
        />

        {/* Optional legacy section; live statement matching is in the SOA section above. */}
        <BankReconciliationCheckingTable page={page} />
      </form>

      <AppDialog
        isOpen={page.isSaveDialogOpen}
        isPending={page.isMutating}
        title="Save Bank Reconciliation?"
        description="Are you sure you want to save this bank reconciliation?"
        confirmLabel="Save"
        tone="question"
        onCancel={() => page.setIsSaveDialogOpen(false)}
        onConfirm={page.handleConfirmSave}
      />

      <AppDialog
        isOpen={page.isCancelDialogOpen}
        isPending={page.isMutating}
        title="Cancel Bank Reconciliation?"
        description={`This will change ${page.existingRecord?.brNo ?? "the selected reconciliation"} status to Cancelled.`}
        confirmLabel="Cancel Reconciliation"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancel}
      />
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

function TextareaField({
  disabled,
  error,
  label,
  name,
  onChange,
  placeholder,
  layout = "row",
  value,
}: Omit<TextFieldProps, "onChange"> & {
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  placeholder?: string;
}) {
  const controlId = `bank-recon-${name}`;

  return (
    <FieldShell controlId={controlId} error={error} label={label} layout={layout}>
      <AppLimitedTextarea
        id={controlId}
        className={textareaClassName}
        disabled={disabled}
        maxLength={500}
        name={name}
        onChange={onChange}
        placeholder={disabled ? "" : placeholder}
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
