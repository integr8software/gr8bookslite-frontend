import { useState } from "react";
import { Minus } from "lucide-react";
import {
  BankNameOptions,
  BankOtherMaxDigits,
  BankOtherOptionValue,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountFormatConstants";
import {
  findBankAccountFormat,
  formatBankAccountNumber,
  getBankAccountMaxLength,
  getBankAccountPattern,
} from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountFormatData";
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
import { FormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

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
  onTextFieldChange,
  onStatusChange,
}: BankAccountsFieldsProps) {
  const checkNumberPreview = buildBankCheckNumberPreview(values);

  // The bank decides the account number length and dash pattern. A saved bank
  // name that is not in the list shows as "Other" with its name kept.
  const [isOtherSelected, setIsOtherSelected] = useState(false);
  const [dashPreference, setDashPreference] = useState<boolean | null>(null);
  const bankFormat = findBankAccountFormat(values.bankName);
  const isOtherBank = !bankFormat && (isOtherSelected || Boolean(values.bankName.trim()));
  const selectedBankOptionValue = bankFormat ? bankFormat.name : isOtherBank ? BankOtherOptionValue : "";
  const withDashes = dashPreference ?? values.accountNumber.includes("-");

  function handleSelectBank(value: string) {
    const nextFormat = value === BankOtherOptionValue ? undefined : findBankAccountFormat(value);
    setIsOtherSelected(value === BankOtherOptionValue);
    onTextFieldChange("bankName", nextFormat ? nextFormat.name : "");
    if (values.accountNumber) {
      onTextFieldChange("accountNumber", formatBankAccountNumber(values.accountNumber, nextFormat, withDashes));
    }
  }

  function handleToggleDashes() {
    const nextWithDashes = !withDashes;
    setDashPreference(nextWithDashes);
    onTextFieldChange("accountNumber", formatBankAccountNumber(values.accountNumber, bankFormat, nextWithDashes));
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <FormField label="Bank Name" error={errors.bankName} htmlFor="bank-accounts-bank-name" required>
          <div className="grid gap-2">
            <AppAdvancedDropdown
              id="bank-accounts-bank-name"
              className="w-full min-w-0"
              readOnly={isReadonly}
              isClearable={false}
              emptyMessage="No matching bank found."
              options={BankNameOptions}
              placeholder="Select Bank"
              searchPlaceholder="Search Bank"
              value={selectedBankOptionValue}
              onChange={(value) => handleSelectBank(String(value))}
            />
            {isOtherBank ? (
              <input
                id="bank-accounts-other-bank-name"
                name="bankName"
                aria-label="Other bank name"
                value={values.bankName}
                onChange={onInputChange}
                readOnly={isReadonly}
                className={ModuleInputDefaultClassName}
                maxLength={100}
                placeholder="Enter bank name"
              />
            ) : null}
          </div>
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
          helper={
            values.status === "Inactive" && !values.accountNumber.trim()
              ? "Add an account number to activate this bank."
              : isReadonly
                ? undefined
                : bankFormat
                  ? `${bankFormat.name}: ${bankFormat.digits} digits`
                  : `Up to ${BankOtherMaxDigits} digits`
          }
          htmlFor="bank-accounts-account-number"
          required={values.status === "Active"}
        >
          <div className="flex gap-2">
            <input
              id="bank-accounts-account-number"
              name="accountNumber"
              inputMode="numeric"
              autoComplete="off"
              value={values.accountNumber}
              onChange={(event) =>
                onTextFieldChange("accountNumber", formatBankAccountNumber(event.target.value, bankFormat, withDashes))
              }
              readOnly={isReadonly}
              maxLength={getBankAccountMaxLength(bankFormat, withDashes)}
              className={`${ModuleInputDefaultClassName} min-w-0 flex-1 tabular-nums`}
              placeholder={getBankAccountPattern(bankFormat) || "Enter account number"}
            />
            {!isReadonly ? (
              <button
                type="button"
                onClick={handleToggleDashes}
                aria-pressed={withDashes}
                className={`inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                  withDashes
                    ? "border-skyblue bg-skyblue/15 text-darknavy"
                    : "border-darknavy/15 bg-white text-darknavy/70 hover:bg-darknavy/5"
                }`}
              >
                <Minus className="size-3.5" aria-hidden="true" />
                <span>{withDashes ? "Remove dashes" : "Add dashes"}</span>
              </button>
            ) : null}
          </div>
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
