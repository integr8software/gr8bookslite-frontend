import {
  DiscountMaintenanceMaxPercentage,
  DiscountMaintenanceTypeOptions,
  DiscountMaintenanceValueTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/discount-maintenance/DiscountMaintenanceConstants";
import type { DiscountMaintenanceFieldsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function DiscountMaintenanceFields({
  errors,
  generatedAccount,
  isReadonly,
  isTransactionTypeLocked,
  values,
  onInputChange,
  onStatusChange,
}: DiscountMaintenanceFieldsProps) {
  return (
    <div className="grid gap-4">
      <FormField label="Discount Name" error={errors.name} required>
        <input
          name="name"
          value={values.name}
          onChange={onInputChange}
          readOnly={isReadonly}
          placeholder="Enter discount name"
        />
      </FormField>

      <FormField label="Transaction Type" error={errors.type} required>
        <select
          name="type"
          value={values.type}
          onChange={onInputChange}
          disabled={isReadonly || isTransactionTypeLocked}
        >
          {DiscountMaintenanceTypeOptions.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Description" error={errors.description}>
        <AppLimitedTextarea
          name="description"
          value={values.description}
          onChange={onInputChange}
          readOnly={isReadonly}
          counterMode="used"
        />
      </FormField>

      <div className="grid gap-4 lg:grid-cols-2">
        <FormField label="Discount Type" error={errors.discountType} required>
          <select
            name="discountType"
            value={values.discountType}
            onChange={onInputChange}
            disabled={isReadonly}
          >
            {DiscountMaintenanceValueTypeOptions.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Discount Value" error={errors.amount} required>
          <input
            name="amount"
            type="number"
            min="0"
            max={values.discountType === "Percentage" ? DiscountMaintenanceMaxPercentage : undefined}
            step="any"
            value={values.amount}
            onChange={onInputChange}
            readOnly={isReadonly}
            placeholder={values.discountType === "Percentage" ? "Enter percentage" : "Enter fixed amount"}
          />
        </FormField>
      </div>

      {isReadonly ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <FormField label="Account Code">
            <input value={generatedAccount.accountCode} readOnly />
          </FormField>
          <FormField label="Account Title">
            <input value={generatedAccount.accountTitle} readOnly />
          </FormField>
          <FormField label="Account Group" className="lg:col-span-2">
            <input value={generatedAccount.accountGroupPath} readOnly />
          </FormField>
        </div>
      ) : null}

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
