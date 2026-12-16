"use client";

import Link from "next/link";
import { ArrowLeft, Ban, Save } from "lucide-react";
import {
  CreditMemoActionCopy,
  CreditMemoCurrencyOptions,
  CreditMemoHref,
  canEditCreditMemoStatus,
} from "@gr8books/frontend/products/books/constants/general-journal/credit-memo/CreditMemoConstants";
import { useCreditMemoFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/credit-memo/useCreditMemoFormPage";
import {
  AppAdvancedDropdown,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import {
  ModuleHeader,
  moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { CreditMemoDataEntryTable } from "@gr8books/frontend/products/books/ui/general-journal/credit-memo/entries/CreditMemoDataEntryTable";
import { CreditMemoNotFound } from "@gr8books/frontend/products/books/ui/general-journal/credit-memo/overview/CreditMemoNotFound";

const fieldClassName =
  "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const readOnlyFieldClassName = `${fieldClassName} !bg-darknavy/5 text-darknavy/60`;
const textareaClassName =
  "app-data-entry-field min-h-24 min-w-0 w-full resize-y rounded-lg border border-darknavy/10 bg-white px-3 py-3 text-sm font-medium leading-6 text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-white disabled:text-darknavy disabled:opacity-60";
const errorClassName = "mt-1.5 block text-xs font-semibold text-coralpink";

export function CreditMemoFormPage() {
  const page = useCreditMemoFormPage();

  const copy = CreditMemoActionCopy[page.mode];
  const title =
    page.mode === "view" && page.existingRecord
      ? `View Credit Memo | ${page.existingRecord.transactionNo}`
      : page.mode === "edit" && page.existingRecord
        ? `Edit Credit Memo | ${page.existingRecord.transactionNo}`
        : copy.title;

  if (page.needsRecord && !page.existingRecord) {
    return <CreditMemoNotFound />;
  }

  return (
    <>
      <form onSubmit={page.handleSubmit} className="grid gap-5">
        <ModuleHeader
          variant="panel"
          titleAs="h1"
          title={title}
          description={copy.description}
          eyebrow={page.values.transactionNo || "Credit memo"}
          actionsClassName="items-center gap-1"
          actions={
            <>
              <Link href={CreditMemoHref} className={moduleHeaderActionClassNames.secondary}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Link>
              {page.mode === "view" && page.existingRecord && canEditCreditMemoStatus(page.existingRecord.status) ? (
                <Link
                  href={`${CreditMemoHref}/edit/${page.existingRecord.id}`}
                  className={moduleHeaderActionClassNames.primary}
                >
                  Edit
                </Link>
              ) : null}
              {!page.isReadonly && page.mode !== "view" ? (
                <>
                  {page.mode === "edit" ? (
                    <button
                      type="button"
                      className={moduleHeaderActionClassNames.danger}
                      onClick={() => page.setIsCancelDialogOpen(true)}
                    >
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

        <section className="min-w-0 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5 sm:p-5">
          <div className="grid min-w-0 gap-x-8 gap-y-5 lg:grid-cols-3">
            <div className="grid min-w-0 content-start gap-4">
              <FieldShell
                controlId="credit-memo-party"
                label="Party Name"
                error={page.errors.partyName || page.errors.partyCode}
                isRequired
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="credit-memo-party"
                    value={page.values.partyCode}
                    readOnly={page.isReadonly}
                    options={page.partyOptions}
                    placeholder="Select Party Name"
                    searchPlaceholder="Search Party Name"
                    emptyMessage={page.partyDropdownEmptyMessage}
                    showSelectedDetails
                    onChange={(value) => page.handleSelectParty(String(value))}
                  />
                </div>
              </FieldShell>

              <FieldShell
                controlId="credit-memo-rc"
                label="RC Name"
                error={page.errors.rcName}
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="credit-memo-rc"
                    value={page.values.rcCode}
                    readOnly={page.isReadonly}
                    options={page.rcOptions}
                    placeholder="Select RC Name"
                    searchPlaceholder="Search RC Name"
                    emptyMessage="No responsibility centers found"
                    showSelectedDetails
                    onChange={(value) => page.handleSelectRc(String(value))}
                  />
                </div>
              </FieldShell>

              <FieldShell
                controlId="credit-memo-project"
                label="Project Name"
                error={page.errors.projectName}
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="credit-memo-project"
                    value={page.values.projectName}
                    readOnly={page.isReadonly}
                    options={page.projectOptions}
                    placeholder="Select Project Name"
                    searchPlaceholder="Search Project Name"
                    emptyMessage="No projects found"
                    showSelectedDetails
                    onChange={(value) => page.handleSelectProject(String(value))}
                  />
                </div>
              </FieldShell>

              <FieldShell
                controlId="credit-memo-type"
                label="Credit Memo Type"
                error={page.errors.creditDebitTypeId}
                isRequired
              >
                <div className="min-w-0">
                  <AppAdvancedDropdown
                    id="credit-memo-type"
                    value={page.values.creditDebitTypeId}
                    readOnly={page.isReadonly}
                    options={page.memoTypeOptions}
                    placeholder="Select Credit Memo Type"
                    searchPlaceholder="Search Credit Memo Type"
                    emptyMessage="No credit memo types. Add one in Financial Setup > Credit & Debit Memo Maintenance."
                    showSelectedDetails
                    onChange={(value) => page.handleSelectMemoType(String(value))}
                  />
                </div>
              </FieldShell>

              <TextareaField
                label="Remarks"
                placeholder="Enter remarks (optional)..."
                name="remarks"
                value={page.values.remarks}
                error={page.errors.remarks}
                disabled={page.isReadonly}
                onChange={page.handleInputChange}
              />
            </div>

            <div className="grid min-w-0 content-start gap-4">
              <TextField
                label="Party Code"
                name="partyCode"
                value={page.values.partyCode}
                error={page.errors.partyCode}
                disabled={page.isReadonly}
                readOnly
                isRequired
                onChange={page.handleInputChange}
              />

              <TextField
                label="RC Code"
                name="rcCode"
                value={page.values.rcCode}
                error={page.errors.rcCode}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
              />

              <TextField
                label="Project Code"
                name="projectCode"
                value={page.values.projectCode}
                error={page.errors.projectCode}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
              />

              <FieldShell label="Currency" controlId="credit-memo-currency" error={page.errors.currency} isRequired>
                <select
                  id="credit-memo-currency"
                  name="currency"
                  className={fieldClassName}
                  disabled={page.isReadonly}
                  value={page.values.currency}
                  onChange={page.handleInputChange}
                >
                  {CreditMemoCurrencyOptions.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </FieldShell>

              <TextField
                label="Exchange"
                name="exchangeRate"
                type="number"
                min="0"
                step="0.000001"
                value={String(page.values.exchangeRate)}
                error={page.errors.exchangeRate}
                disabled={page.isReadonly}
                isRequired
                onChange={page.handleInputChange}
              />
            </div>

            <div className="grid min-w-0 content-start gap-4">
              <TextField
                label="CM No"
                name="transactionNo"
                value={page.values.transactionNo}
                error={page.errors.transactionNo}
                disabled={page.isTransactionNumberReadonly}
                isRequired
                onChange={page.handleInputChange}
              />

              <TextField
                label="CM Date"
                name="documentDate"
                type="date"
                value={page.values.documentDate}
                error={page.errors.documentDate}
                disabled={page.isReadonly}
                isRequired
                onChange={page.handleInputChange}
              />

              <TextField
                label="Status"
                name="status"
                value={page.values.status}
                error={page.errors.status}
                disabled={page.isReadonly}
                readOnly
                onChange={page.handleInputChange}
              />
            </div>
          </div>
        </section>

        <CreditMemoDataEntryTable page={page} />
      </form>

      <AppDialog
        isOpen={page.isSaveDialogOpen}
        isPending={page.isMutating}
        title="Save credit memo?"
        description="Are you sure you want to save this credit memo?"
        confirmLabel="Save"
        tone="question"
        onCancel={page.handleCancelSaveVoucher}
        onConfirm={page.handleConfirmSaveVoucher}
      />

      <AppDialog
        isOpen={page.isCancelDialogOpen}
        isPending={page.isMutating}
        title="Cancel credit memo?"
        description={`This will change ${page.existingRecord?.transactionNo ?? "the selected credit memo"} status to Cancelled.`}
        confirmLabel="Cancel Credit Memo"
        tone="danger"
        onCancel={() => page.setIsCancelDialogOpen(false)}
        onConfirm={page.handleConfirmCancelVoucher}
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
};

function TextField({
  disabled,
  error,
  isRequired = false,
  label,
  min,
  name,
  onChange,
  readOnly = false,
  step,
  type = "text",
  value,
}: TextFieldProps) {
  const controlId = `credit-memo-${name}`;

  return (
    <FieldShell controlId={controlId} error={error} isRequired={isRequired} label={label}>
      <input
        id={controlId}
        className={readOnly ? readOnlyFieldClassName : fieldClassName}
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
  value,
}: Omit<TextFieldProps, "onChange"> & {
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  placeholder?: string;
}) {
  const controlId = `credit-memo-${name}`;

  return (
    <FieldShell controlId={controlId} error={error} label={label}>
      <AppLimitedTextarea
        id={controlId}
        className={textareaClassName}
        disabled={disabled}
        maxLength={500}
        name={name}
        onChange={onChange}
        placeholder={placeholder}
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
}: {
  children: React.ReactNode;
  controlId?: string;
  error?: string;
  isRequired?: boolean;
  label: string;
}) {
  return (
    <div className="grid min-w-0 gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      {controlId ? (
        <label htmlFor={controlId} className="pt-2 text-sm font-semibold text-darknavy">
          {label}
          {isRequired ? <span className="ml-1 text-coralpink">*</span> : null}
        </label>
      ) : (
        <span className="pt-2 text-sm font-semibold text-darknavy">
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
