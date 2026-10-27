"use client";

import { useMemo, useState } from "react";
import { useWarehousesStore } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouses/useWarehouses";
import type {
  MaterialRequestFormErrors,
  MaterialRequestFormValues,
} from "@gr8books/frontend/products/books/types/inventory/material-request/MaterialRequestTypes";
import type { WarehouseActionMode } from "@gr8books/frontend/products/books/types/warehouse-management/warehouses/WarehouseTypes";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { WarehouseDrawer } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouses/WarehouseDrawer";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";

type MaterialRequestDetailsPanelProps = {
  errors: MaterialRequestFormErrors;
  isReadonly: boolean;
  updateField: <TKey extends keyof MaterialRequestFormValues>(field: TKey, value: MaterialRequestFormValues[TKey]) => void;
  values: MaterialRequestFormValues;
};

export function MaterialRequestDetailsPanel({ errors, isReadonly, updateField, values }: MaterialRequestDetailsPanelProps) {
  const { warehouses } = useWarehousesStore();
  const [isWarehouseDrawerOpen, setIsWarehouseDrawerOpen] = useState(false);
  const remainingRemarks = Math.max(0, RemarksLimit - values.remarks.length);
  const warehouseOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      includeCurrentWarehouseOptions(
        warehouses.map((warehouse) => ({
          description: warehouse.branchName,
          label: warehouse.code,
          name: warehouse.name,
          value: warehouse.name,
        })),
        [values.toWarehouse, values.department],
      ),
    [values.department, values.toWarehouse, warehouses],
  );
  return (
    <>
      <div className="rounded-md border border-darknavy/10 bg-white p-2 shadow-sm shadow-darknavy/5 sm:p-3">
        <div className="grid gap-x-10 gap-y-3 xl:grid-cols-2 2xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1.2fr)_minmax(0,0.95fr)]">
          <div className="grid min-w-0 content-start gap-4">
            <Field
              error={errors.vceName}
              id={MaterialRequestFieldIds.vceName}
              isRequired
              label="Party Name"
              value={values.vceName}
              readOnly={isReadonly}
              onChange={(value) => updateField("vceName", value)}
            />
            <Field
              error={errors.projectRef}
              id={MaterialRequestFieldIds.projectRef}
              label="Proj. Ref No"
              value={values.projectRef}
              readOnly={isReadonly}
              onChange={(value) => updateField("projectRef", value)}
            />
            <Field
              error={errors.projectName}
              id={MaterialRequestFieldIds.projectName}
              label="Project Name"
              value={values.projectName}
              readOnly={isReadonly}
              onChange={(value) => updateField("projectName", value)}
            />
            <RemarksField
              isReadonly={isReadonly}
              remainingRemarks={remainingRemarks}
              value={values.remarks}
              onChange={(value) => updateField("remarks", value)}
            />
          </div>
          <div className="grid min-w-0 content-start gap-4">
            <Field
              error={errors.vceCode}
              id={MaterialRequestFieldIds.vceCode}
              isRequired
              label="Party Code"
              value={values.vceCode}
              disabled
              readOnly={isReadonly}
              onChange={(value) => updateField("vceCode", value)}
            />
            <SelectField
              error={errors.referenceModule}
              id={MaterialRequestFieldIds.referenceModule}
              label="MR Type"
              options={MaterialRequestTypeOptions}
              value={values.referenceModule}
              readOnly={isReadonly}
              onChange={(value) => updateField("referenceModule", value)}
            />
            <WarehouseDropdownField
              error={errors.toWarehouse}
              id={MaterialRequestFieldIds.toWarehouse}
              isReadonly={isReadonly}
              isRequired
              label="Source Warehouse"
              value={values.toWarehouse}
              options={warehouseOptions}
              onAddWarehouse={() => setIsWarehouseDrawerOpen(true)}
              onChange={(value) => updateField("toWarehouse", value)}
            />
            <WarehouseDropdownField
              error={errors.department}
              id={MaterialRequestFieldIds.department}
              isReadonly={isReadonly}
              isRequired
              label="Requesting Warehouse"
              value={values.department}
              options={warehouseOptions}
              onAddWarehouse={() => setIsWarehouseDrawerOpen(true)}
              onChange={(value) => updateField("department", value)}
            />
            <CurrencyExchangeRateField currency="PHP" exchangeRate="1.0000" />
          </div>
          <div className="grid min-w-0 content-start gap-4">
            <Field
              error={errors.requestNo}
              id={MaterialRequestFieldIds.requestNo}
              isRequired
              label="MR No."
              value={values.requestNo}
              disabled
              readOnly={isReadonly}
              onChange={(value) => updateField("requestNo", value)}
            />
            <Field
              error={errors.documentDate}
              id={MaterialRequestFieldIds.documentDate}
              label="MR Date"
              isRequired
              type="date"
              value={values.documentDate}
              readOnly={isReadonly}
              onChange={(value) => updateField("documentDate", value)}
            />
            <Field
              error={errors.requiredDate}
              id={MaterialRequestFieldIds.requiredDate}
              label="Date Needed"
              isRequired
              type="date"
              value={values.requiredDate}
              readOnly={isReadonly}
              onChange={(value) => updateField("requiredDate", value)}
            />
            <Field
              error={errors.referenceNo}
              id={MaterialRequestFieldIds.referenceNo}
              label="SO No"
              value={values.referenceNo}
              readOnly={isReadonly}
              onChange={(value) => updateField("referenceNo", value)}
            />
            <Field
              error={errors.purpose}
              id={MaterialRequestFieldIds.purpose}
              label="Job Order No"
              value={values.purpose}
              readOnly={isReadonly}
              onChange={(value) => updateField("purpose", value)}
            />
            <StatusField error={errors.status} status={values.status} />
          </div>
        </div>
      </div>

      <WarehouseDrawer
        isOpen={isWarehouseDrawerOpen}
        mode={"add" satisfies WarehouseActionMode}
        onClose={() => setIsWarehouseDrawerOpen(false)}
      />
    </>
  );
}

const RemarksLimit = 500;
const MaterialRequestTypeOptions = [
  { label: "-Select MR Type-", value: "" },
  { label: "Issuance to Department", value: "Issuance to Department" },
  { label: "Warehouse Transfer", value: "Warehouse Transfer" },
] as const;
const MaterialRequestFieldIds = {
  department: "material-request-department",
  documentDate: "material-request-document-date",
  currency: "material-request-currency",
  exchangeRate: "material-request-exchange-rate",
  partyName: "material-request-party-member",
  projectName: "material-request-project-name",
  projectRef: "material-request-project-ref",
  purpose: "material-request-purpose",
  referenceModule: "material-request-reference-module",
  referenceNo: "material-request-reference-no",
  remarks: "material-request-remarks",
  requestNo: "material-request-request-no",
  requiredDate: "material-request-required-date",
  status: "material-request-status",
  toWarehouse: "material-request-to-warehouse",
  vceCode: "material-request-vce-code",
  vceName: "material-request-vce-name",
} as const;

type FieldProps = {
  disabled?: boolean;
  error?: string;
  id: string;
  isRequired?: boolean;
  label: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  type?: string;
  value: string;
};

function SelectField({
  error,
  id,
  isRequired = false,
  label,
  onChange,
  options,
  readOnly,
  value,
}: FieldProps & { options: readonly { label: string; value: string }[] }) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      <FieldLabel htmlFor={id} isRequired={isRequired}>
        {label}
      </FieldLabel>
      <div>
        <select
          id={id}
          value={value}
          disabled={readOnly}
          aria-describedby={errorId}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClassName()}
        >
          {options.map((option) => (
            <option key={option.value || option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error ? <ErrorText id={errorId} message={error} /> : null}
      </div>
    </div>
  );
}

function WarehouseDropdownField({
  error,
  id,
  isReadonly,
  isRequired = false,
  label,
  onAddWarehouse,
  onChange,
  options,
  value,
}: {
  error?: string;
  id: string;
  isReadonly: boolean;
  isRequired?: boolean;
  label: string;
  onAddWarehouse: () => void;
  onChange: (value: string) => void;
  options: AppAdvancedDropdownOption[];
  value: string;
}) {
  const errorId = error ? `${id}-error` : undefined;
  const labelId = `${id}-label`;

  return (
    <div className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      <FieldLabel id={labelId} htmlFor={id} isRequired={isRequired}>
        {label}
      </FieldLabel>
      <div>
        <AppAdvancedDropdown
          addAction={{
            disabled: isReadonly,
            label: "Add Warehouse",
            onClick: onAddWarehouse,
          }}
          aria-describedby={errorId}
          aria-invalid={Boolean(error)}
          aria-labelledby={labelId}
          id={id}
          options={options}
          placeholder="Select warehouse"
          readOnly={isReadonly}
          searchPlaceholder="Search warehouses"
          showSelectedDetails
          value={value}
          onChange={(nextValue) => onChange(String(nextValue))}
        />
        {error ? <ErrorText id={errorId} message={error} /> : null}
      </div>
    </div>
  );
}

function CurrencyExchangeRateField({ currency, exchangeRate }: { currency: string; exchangeRate: string }) {
  return (
    <div className="grid min-w-0 gap-1.5 sm:grid-cols-[7.5rem_minmax(0,1fr)_max-content_6.5rem] sm:items-start">
      <FieldLabel htmlFor={MaterialRequestFieldIds.currency} isRequired={false}>
        Currency
      </FieldLabel>
      <div className="min-w-0">
        <select id={MaterialRequestFieldIds.currency} value={currency} disabled className={fieldClassName()} aria-label="Currency">
          <option value={currency}>{currency}</option>
        </select>
      </div>
      <FieldLabel htmlFor={MaterialRequestFieldIds.exchangeRate} isRequired={false}>
        Exchange Rate
      </FieldLabel>
      <div className="min-w-0">
        <input
          id={MaterialRequestFieldIds.exchangeRate}
          type="text"
          value={exchangeRate}
          readOnly
          className={fieldClassName("text-right tabular-nums")}
          aria-label="Exchange Rate"
        />
      </div>
    </div>
  );
}

function StatusField({ error, status }: { error?: string; status: MaterialRequestFormValues["status"] }) {
  const errorId = error ? `${MaterialRequestFieldIds.status}-error` : undefined;

  return (
    <div className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      <FieldLabel htmlFor={MaterialRequestFieldIds.status} isRequired>
        Status
      </FieldLabel>
      <div>
        <input
          id={MaterialRequestFieldIds.status}
          type="text"
          value={status}
          readOnly
          className={fieldClassName()}
          aria-describedby={errorId}
          aria-invalid={Boolean(error)}
        />
        {error ? <ErrorText id={errorId} message={error} /> : null}
      </div>
    </div>
  );
}

function RemarksField({
  isReadonly,
  onChange,
  remainingRemarks,
  value,
}: {
  isReadonly: boolean;
  onChange: (value: string) => void;
  remainingRemarks: number;
  value: string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      <label htmlFor={MaterialRequestFieldIds.remarks} className="pt-2 text-sm font-semibold text-darknavy">
        Remarks
      </label>
      <div>
        <textarea
          id={MaterialRequestFieldIds.remarks}
          value={value}
          readOnly={isReadonly}
          maxLength={RemarksLimit}
          onChange={(event) => onChange(event.target.value)}
          rows={2}
          className={fieldClassName("min-h-16 py-2")}
        />
        <p className="mt-1 text-xs font-medium text-darknavy/55">Characters remaining: {remainingRemarks}</p>
      </div>
    </div>
  );
}

function Field({ disabled = false, error, id, isRequired = false, label, onChange, readOnly, type = "text", value }: FieldProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      <FieldLabel htmlFor={id} isRequired={isRequired}>
        {label}
      </FieldLabel>
      <div>
        <input
          id={id}
          type={type}
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          aria-describedby={errorId}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
          className={fieldClassName()}
        />
        {error ? <ErrorText id={errorId} message={error} /> : null}
      </div>
    </div>
  );
}

function FieldLabel({ children, htmlFor, id, isRequired }: { children: string; htmlFor: string; id?: string; isRequired: boolean }) {
  return (
    <label id={id} htmlFor={htmlFor} className="pt-2 text-sm font-semibold text-darknavy">
      {children}
      <ModuleFieldRequiredMark fallbackRequired={isRequired} label={children} />
    </label>
  );
}

function fieldClassName(extraClassName?: string) {
  return joinClasses(
    "app-data-entry-field h-10 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 read-only:bg-white read-only:text-darknavy disabled:bg-white disabled:text-darknavy",
    extraClassName,
  );
}

function ErrorText({ id, message }: { id?: string; message: string }) {
  return (
    <p id={id} className="mt-1.5 text-xs font-semibold text-coralpink">
      {message}
    </p>
  );
}

function includeCurrentWarehouseOptions(options: AppAdvancedDropdownOption[], values: string[]) {
  const optionByValue = new Map(options.map((option) => [option.value, option]));

  values.forEach((value) => {
    const normalizedValue = value.trim();

    if (!normalizedValue || optionByValue.has(normalizedValue)) {
      return;
    }

    optionByValue.set(normalizedValue, {
      description: "Saved warehouse value",
      name: normalizedValue,
      value: normalizedValue,
    });
  });

  return Array.from(optionByValue.values());
}
