import type { ChangeEvent, ClipboardEventHandler, KeyboardEventHandler } from "react";
import { TermsMaintenanceDatemodeOptions } from "@/app/src/constants/modules/financial-maintenance/terms-maintenance/TermsMaintenanceConstants";
import type { TermsMaintenanceFieldsProps } from "@/app/src/types/modules/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { AppSwitch } from "@/app/src/ui/shared/app/AppSwitch";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@/app/src/utils/status.util";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { FormField, ModuleInputDefaultClassName } from "@/app/src/ui/shared/field-management/ModuleFormField";

const downpaymentTypeOptions: AppAdvancedDropdownOption[] = [
  { name: "Percent (%)", value: "PERCENTAGE" },
  { name: "Amount", value: "AMOUNT" },
];

export function TermsMaintenanceFields({ errors, isReadonly, values, onInputChange, onStatusChange }: TermsMaintenanceFieldsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <input type="hidden" name="termType" value="CREDIT" />

      <FormField label="Term Name" error={errors.name} className="lg:col-span-2" required>
        <input name="name" value={values.name} onChange={onInputChange} readOnly={isReadonly} placeholder="Enter Term Name..." />
      </FormField>

      <FormField label="Description" error={errors.description} className="lg:col-span-2">
        <AppLimitedTextarea
          name="description"
          maxLength={500}
          value={values.description}
          onChange={onInputChange}
          readOnly={isReadonly}
          showCounter={false}
          className={isReadonly ? "placeholder:italic" : undefined}
        />
      </FormField>

      <FormField label="Datemode" error={errors.datemode} required>
        <select name="datemode" value={values.datemode} onChange={onInputChange} disabled={isReadonly}>
          {TermsMaintenanceDatemodeOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        label="Period"
        error={errors.period}
        warning={values.period.trim() === "0" ? "Credit terms must have a period of 1 or greater." : undefined}
        required
      >
        <input
          name="period"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={values.period}
          onChange={onInputChange}
          onKeyDown={preventNonWholeNumberInput}
          onPaste={preventNonWholeNumberPaste}
          onWheel={(event) => event.currentTarget.blur()}
          readOnly={isReadonly}
          placeholder="Enter period"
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
      <FormField label="Downpayment" error={errors.downpayment} className="lg:col-span-1">
        <div className="grid grid-cols-[minmax(0,1fr)_9rem] gap-2">
          <input
            className={ModuleInputDefaultClassName}
            name="downpayment"
            type="number"
            min="0"
            max={values.downpaymentType === "PERCENTAGE" ? 100 : undefined}
            step="0.01"
            inputMode="decimal"
            value={values.downpayment}
            onChange={onInputChange}
            readOnly={isReadonly}
            placeholder="0"
          />
          <AppAdvancedDropdown
            className="w-full"
            isClearable={false}
            isSearchable={false}
            options={downpaymentTypeOptions}
            value={values.downpaymentType}
            readOnly={isReadonly}
            onChange={(nextValue) =>
              onInputChange({
                target: {
                  name: "downpaymentType",
                  value: Array.isArray(nextValue) ? (nextValue[0] ?? "") : nextValue,
                },
              } as unknown as ChangeEvent<HTMLSelectElement>)
            }
          />
        </div>
      </FormField>
    </div>
  );
}

const blockedPeriodKeys = new Set(["e", "E", "+", "-", "."]);

const preventNonWholeNumberInput: KeyboardEventHandler<HTMLInputElement> = (event) => {
  if (blockedPeriodKeys.has(event.key)) {
    event.preventDefault();
  }
};

const preventNonWholeNumberPaste: ClipboardEventHandler<HTMLInputElement> = (event) => {
  const pastedText = event.clipboardData.getData("text");

  if (!/^\d+$/.test(pastedText.trim())) {
    event.preventDefault();
  }
};
