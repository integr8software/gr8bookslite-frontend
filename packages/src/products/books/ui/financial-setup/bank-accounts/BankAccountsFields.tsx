import {
  BankAccountsAccountTypeOptions,
  BankAccountsDefaultBankSwitchOption,
  BankAccountsNotDefaultBankSwitchOption,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { buildBankCheckNumberPreview } from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountsData";
import type { BankAccountsFieldsProps } from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import {
  formatExchangeRateDisplay,
  formatExchangeRateInput,
  preventNonWholeNumberInput,
  preventNonWholeNumberPaste,
} from "@gr8books/frontend/shared/utils/number.util";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function BankAccountsFields({
  accountOptions,
  currencyOptions,
  errors,
  isAccountOptionsLoading,
  isBaseCurrency,
  isExchangeRateLoading,
  isReadonly,
  values,
  onAccountChange,
  onCurrencyChange,
  onExchangeRateChange,
  onDefaultChange,
  onInputChange,
  onStatusChange,
}: BankAccountsFieldsProps) {
  const checkNumberPreview = buildBankCheckNumberPreview(values);

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <FormField label="Bank Name" error={errors.bankName} required>
          <input
            id="bank-accounts-bank-name"
            name="bankName"
            value={values.bankName}
            onChange={onInputChange}
            readOnly={isReadonly}
            placeholder="BDO"
          />
        </FormField>
        <FormField label="Branch" error={errors.branch}>
          <input
            id="bank-accounts-branch"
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
            id="bank-accounts-account-number"
            name="accountNumber"
            value={values.accountNumber}
            onChange={onInputChange}
            readOnly={isReadonly}
            placeholder="Required before activation"
          />
        </FormField>
        <FormField label="Account Type" error={errors.accountType} required>
          <select
            id="bank-accounts-account-type"
            name="accountType"
            value={values.accountType}
            onChange={onInputChange}
            disabled={isReadonly}
          >
            {BankAccountsAccountTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Account Title" error={errors.coaId} required>
          <AppAdvancedDropdown
            id="bank-accounts-account-title"
            className="w-full min-w-0"
            readOnly={isReadonly}
            isClearable={false}
            menuMinWidth={360}
            options={accountOptions}
            placeholder={isAccountOptionsLoading ? "Loading..." : "Select posting account"}
            searchPlaceholder="Search Account Title"
            value={values.coaId}
            onChange={(value) => onAccountChange(String(value))}
          />
        </FormField>
        <FormField label="Account Code">
          <input id="bank-accounts-account-code" name="accountCode" value={values.accountCode} readOnly />
        </FormField>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        <FormField label="Series Start" error={errors.seriesStart} required>
          <input
            id="bank-accounts-series-start"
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
            id="bank-accounts-series-end"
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
            id="bank-accounts-series-digits"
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
            id="bank-accounts-check-number-preview"
            value={checkNumberPreview}
            readOnly
          />
        </FormField>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        <FormField label="Currency" error={errors.currencyCode} required>
          <AppAdvancedDropdown
            id="bank-accounts-currency"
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
        <FormField label="Exchange Rate" error={errors.currencyExchangeRate} required>
          <input
            id="bank-accounts-exchange-rate"
            type="text"
            inputMode="decimal"
            className="text-right tabular-nums"
            value={isBaseCurrency ? "1.00" : values.currencyExchangeRate}
            readOnly={isReadonly || isBaseCurrency}
            disabled={isExchangeRateLoading && !isReadonly}
            placeholder="0.00"
            onChange={(event) => onExchangeRateChange(formatExchangeRateInput(event.target.value))}
            onBlur={() => onExchangeRateChange(formatExchangeRateDisplay(values.currencyExchangeRate))}
          />
        </FormField>
        <FormField label="Default Bank">
          <AppSwitch
            falseOption={BankAccountsNotDefaultBankSwitchOption}
            value={values.isDefault}
            onChange={onDefaultChange}
            readOnly={isReadonly}
            trueOption={BankAccountsDefaultBankSwitchOption}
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
