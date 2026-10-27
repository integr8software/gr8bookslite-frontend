import * as React from "react";
import { TransactionTypeFormProps } from "@gr8books/frontend/products/books/types/item-management/inventory-transaction-type/TransactionTypeTypes";
import {
  TransactionTypeModuleDescriptions,
  TransactionTypeNamePlaceholder,
} from "@gr8books/frontend/products/books/constants/item-management/inventory-transaction-type/TransactionTypeConstants";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppRadioGroup } from "@gr8books/frontend/shared/ui/form-controls/AppRadioGroup";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";
import { ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";

export function TransactionTypeForm({
  accountOptions,
  errors,
  isReadonly,
  moduleOptions,
  values,
  onAccountChange,
  onInputChange,
  onModuleChange,
  onStatusChange,
}: TransactionTypeFormProps) {
  const moduleRadioOptions = moduleOptions.map((option) => ({
    description: TransactionTypeModuleDescriptions[option.value as keyof typeof TransactionTypeModuleDescriptions],
    label: option.label,
    value: option.value,
  }));

  return (
    <div className="grid gap-4">
      <FormField label="Inventory Transaction Type Name" error={errors.name} required>
        <input
          name="name"
          value={values.name}
          onChange={onInputChange}
          readOnly={isReadonly}
          className={ModuleInputDefaultClassName}
          placeholder={TransactionTypeNamePlaceholder}
        />
      </FormField>

      <FormField label="Description" error={errors.description}>
        <AppLimitedTextarea
          name="description"
          value={values.description}
          onChange={onInputChange}
          readOnly={isReadonly}
          className={`${ModuleInputDefaultClassName} min-h-24 py-3`}
          counterMode="used"
          placeholder="Enter description..."
        />
      </FormField>

      <FormField asFieldset label="Goods Movement" error={errors.moduleIds} required>
        <AppRadioGroup
          aria-label="Goods Movement"
          name="moduleIds"
          options={moduleRadioOptions}
          readOnly={isReadonly}
          value={values.moduleIds[0] ?? ""}
          onChange={onModuleChange}
        />
      </FormField>

      <FormField label="Account Title" error={errors.accountId} required>
        <ChartAccountDropdown
          accounts={accountOptions}
          placeholder="Search account by name or code"
          readOnly={isReadonly}
          value={values.accountId}
          onChange={onAccountChange}
        />
      </FormField>

      <FormField label="Status" error={errors.status} required>
        <AppSwitch
          falseOption={MaintenanceInactiveStatusSwitchOption}
          value={values.status}
          onChange={onStatusChange}
          readOnly={isReadonly}
          trueOption={MaintenanceActiveStatusSwitchOption}
        />
      </FormField>
    </div>
  );
}

function FormField({
  asFieldset,
  children,
  className,
  error,
  label,
  required,
}: {
  asFieldset?: boolean;
  children: React.ReactNode;
  className?: string;
  error?: string;
  label: string;
  required?: boolean;
}) {
  if (asFieldset) {
    return (
      <fieldset className={className}>
        <legend className="mb-2 block text-sm font-semibold text-darknavy">
          {label}
          <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={required} label={label} leadingSpace />
        </legend>
        {children}
        {error ? <span className="mt-1 block text-xs font-medium text-coralpink">{error}</span> : null}
      </fieldset>
    );
  }

  return (
    <label className={className}>
      <span className="mb-2 block text-sm font-semibold text-darknavy">
        {label}
        <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={required} label={label} leadingSpace />
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-coralpink">{error}</span> : null}
    </label>
  );
}
