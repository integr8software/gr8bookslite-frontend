import {
  BankMasterfileAccountTypeOptions,
  BankMasterfileDefaultBankSwitchOption,
  BankMasterfileNotDefaultBankSwitchOption,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/bank-masterfile/BankMasterfileConstants";
import { buildBankCheckNumberPreview, buildBankMasterfileAccountName } from "@gr8books/frontend/products/books/data/financial-maintenance/bank-masterfile/BankMasterfileData";
import type { BankMasterfileFieldsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/bank-masterfile/BankMasterfileTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { preventNonWholeNumberInput, preventNonWholeNumberPaste } from "@gr8books/frontend/shared/utils/number.util";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function BankMasterfileFields({
  accountCode,
  currencyOptions,
  errors,
  isAccountCodeLoading,
  isReadonly,
  mode,
  values,
  onCurrencyChange,
  onDefaultChange,
  onInputChange,
  onStatusChange,
}: BankMasterfileFieldsProps) {
  const accountName = buildBankMasterfileAccountName(values);
  const checkNumberPreview = buildBankCheckNumberPreview(values);

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <FormField label="Bank Name" error={errors.bankName} required>
          <input
            id="bank-masterfile-bank-name"
            name="bankName"
            value={values.bankName}
            onChange={onInputChange}
            readOnly={isReadonly}
            placeholder="BDO"
          />
        </FormField>
        <FormField label="Branch" error={errors.branch}>
          <input
            id="bank-masterfile-branch"
            name="branch"
            value={values.branch}
            onChange={onInputChange}
            readOnly={isReadonly}
            placeholder="Makati Branch"
          />
        </FormField>
        <FormField
          label="Account Number"
          error={errors.accountNumber}
          helper={values.status === "Inactive" && !values.accountNumber.trim() ? "Add an account number to activate this bank." : undefined}
          required={values.status === "Active"}
        >
          <input
            id="bank-masterfile-account-number"
            name="accountNumber"
            value={values.accountNumber}
            onChange={onInputChange}
            readOnly={isReadonly}
            placeholder="Required before activation"
          />
        </FormField>
        <FormField label="Account Type" error={errors.accountType} required>
          <select
            id="bank-masterfile-account-type"
            name="accountType"
            value={values.accountType}
            onChange={onInputChange}
            disabled={isReadonly}
          >
            {BankMasterfileAccountTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Account Code">
          <input
            id="bank-masterfile-account-code"
            name="accountCode"
            value={mode === "add" ? (isAccountCodeLoading ? "Loading..." : accountCode || "Auto series") : accountCode}
            readOnly
          />
        </FormField>
        <FormField label="Account Title">
          <input
            id="bank-masterfile-account-title"
            name="accountTitle"
            value={accountName}
            readOnly
          />
        </FormField>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        <FormField label="Series Start" error={errors.seriesStart} required>
          <input
            id="bank-masterfile-series-start"
            name="seriesStart"
            inputMode="numeric"
            value={values.seriesStart}
            onChange={onInputChange}
            onKeyDown={preventNonWholeNumberInput}
            onPaste={preventNonWholeNumberPaste}
            readOnly={isReadonly}
            placeholder="000001"
          />
        </FormField>
        <FormField label="Series End" error={errors.seriesEnd} required>
          <input
            id="bank-masterfile-series-end"
            name="seriesEnd"
            inputMode="numeric"
            value={values.seriesEnd}
            onChange={onInputChange}
            onKeyDown={preventNonWholeNumberInput}
            onPaste={preventNonWholeNumberPaste}
            readOnly={isReadonly}
            placeholder="999999"
          />
        </FormField>
        <FormField label="Series Digits" error={errors.seriesDigits} required>
          <input
            id="bank-masterfile-series-digits"
            name="seriesDigits"
            type="number"
            inputMode="numeric"
            min="1"
            value={values.seriesDigits}
            onChange={onInputChange}
            onKeyDown={preventNonWholeNumberInput}
            onPaste={preventNonWholeNumberPaste}
            readOnly={isReadonly}
            placeholder="6"
          />
        </FormField>
        <FormField label="Check No. Preview">
          <input
            id="bank-masterfile-check-number-preview"
            value={checkNumberPreview}
            readOnly
          />
        </FormField>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <FormField label="Currency" error={errors.currencyCode} required>
          <AppAdvancedDropdown
            id="bank-masterfile-currency"
            className="w-full min-w-0"
            readOnly={isReadonly}
            isClearable={false}
            menuMinWidth={320}
            options={currencyOptions}
            placeholder="Currency"
            searchPlaceholder="Search Currency"
            value={values.currencyCode}
            onChange={(value) => onCurrencyChange(String(value))}
          />
        </FormField>
        <FormField label="Default Bank">
          <AppSwitch
            falseOption={BankMasterfileNotDefaultBankSwitchOption}
            value={values.isDefault}
            onChange={onDefaultChange}
            readOnly={isReadonly}
            trueOption={BankMasterfileDefaultBankSwitchOption}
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
    </div>
  );
}
