"use client";

import { PaymentTypeOptions } from "@gr8books/frontend/products/books/data/financial-maintenance/payment-type/PaymentTypeData";
import type {
  PaymentTypeClassification,
  PaymentTypeFieldsProps,
} from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function PaymentTypeFields({ errors, isReadonly, onInputChange, values }: PaymentTypeFieldsProps) {
  return (
    <div className="grid gap-5">
      <FormField label="Payment Type Name" error={errors.paymentType} required>
        <input
          value={values.paymentType}
          readOnly={isReadonly}
          onChange={(event) => onInputChange("paymentType", event.target.value)}
          placeholder="Enter payment type name"
        />
      </FormField>

      <FormField label="Category" error={errors.type} required>
        <select
          value={values.type}
          disabled={isReadonly}
          onChange={(event) => onInputChange("type", event.target.value as PaymentTypeClassification)}
        >
          <option value="">--Select Category--</option>
          {PaymentTypeOptions.map((typeOption) => (
            <option key={typeOption} value={typeOption}>
              {typeOption}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Description" error={errors.description}>
        <AppLimitedTextarea
          value={values.description}
          readOnly={isReadonly}
          onChange={(event) => onInputChange("description", event.target.value)}
          counterMode="used"
        />
      </FormField>

      <FormField label="Status" error={errors.status} required className="max-w-xs">
        <AppSwitch
          falseOption={MaintenanceInactiveStatusSwitchOption}
          value={values.status}
          readOnly={isReadonly}
          onChange={(status) => onInputChange("status", status)}
          trueOption={MaintenanceActiveStatusSwitchOption}
        />
      </FormField>
    </div>
  );
}
