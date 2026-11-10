import { useMemo, useState } from "react";
import type { DisbursementVoucherDetailsFormProps } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { createVoucherPaymentTypeOptions } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import { useDisbursementVoucherDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherDetailsLookups";
import { useDebounce } from "@gr8books/frontend/shared/hooks/useDebounce";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export function DisbursementVoucherDetailsFields({
  bankInformation,
  canAddPartyName,
  canAddPaymentType,
  canAddProjectName,
  currencyOptions,
  errors,
  isExchangeRateLoading,
  isReadonly,
  onOpenPartyNameDrawer,
  onOpenPaymentTypeDrawer,
  onOpenProjectNameDrawer,
  onCurrencyChange,
  onPartyChange,
  onPaymentTypeChange,
  onUpdateField,
  paymentTypeOptions: propsPaymentTypeOptions,
  paymentTypeRecords: propsPaymentTypeRecords,
  values,
}: DisbursementVoucherDetailsFormProps) {
  const [partySearch, setPartySearch] = useState("");
  const [exchangeRateInput, setExchangeRateInput] = useState<string | null>(null);
  const debouncedPartySearch = useDebounce(partySearch, 500);
  const {
    handlePartyLookupOpen,
    handlePaymentTypeLookupOpen,
    handleProjectLookupOpen,
    isPartyLookupLoading,
    isPaymentTypeLookupLoading,
    isProjectLookupLoading,
    partyOptions,
    paymentTypeOptions: lookupPaymentTypeOptions,
    projectOptions,
  } = useDisbursementVoucherDetailsLookups(values, debouncedPartySearch);

  const paymentTypeOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      propsPaymentTypeOptions ??
      (propsPaymentTypeRecords
        ? createVoucherPaymentTypeOptions({
            currentPaymentType: values.paymentMethod,
            paymentTypeRecords: propsPaymentTypeRecords,
          })
        : lookupPaymentTypeOptions),
    [propsPaymentTypeOptions, propsPaymentTypeRecords, values.paymentMethod, lookupPaymentTypeOptions],
  );

  return (
    <div className="transaction-form-panels grid min-w-0 gap-4">
      <TransactionSection
        number={1}
        title="Supplier & Payment Information"
        collapsible
        className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields"
      >
        <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
          <TransactionField compact className="col-span-full" label="Party Name" error={errors.partyName} isRequired>
            <AppLookupDropdown
              value={values.partyCode}
              options={partyOptions}
              readOnly={isReadonly}
              placeholder={isReadonly ? "" : "Select Party Name"}
              searchPlaceholder="Search Party Name"
              emptyMessage={isPartyLookupLoading ? "Loading Party Name options..." : "No Party Name options found."}
              onOpen={handlePartyLookupOpen}
              onSearchChange={setPartySearch}
              addAction={
                !isReadonly && canAddPartyName
                  ? {
                      label: "Add Party Name",
                      onClick: onOpenPartyNameDrawer,
                    }
                  : undefined
              }
              onChange={(code, name) => {
                const party = partyOptions.find((option) => option.value === code || option.label === code);
                const partyName = party?.name ?? name ?? values.partyName;
                const partyCode = party?.label ?? code ?? values.partyCode;
                onPartyChange(partyCode, partyName);
              }}
            />
          </TransactionField>
          <TransactionField compact className="col-span-full" label="Project Name">
            <AppLookupDropdown
              value={values.projectName}
              options={projectOptions}
              showSelectedDetails
              readOnly={isReadonly}
              placeholder={isReadonly ? "" : "Select Project Name"}
              searchPlaceholder="Search Project Name"
              emptyMessage={isProjectLookupLoading ? "Loading Project Name options..." : "No Project Name options found."}
              onOpen={handleProjectLookupOpen}
              addAction={
                !isReadonly && canAddProjectName
                  ? {
                      label: "Add Project Name",
                      onClick: onOpenProjectNameDrawer,
                    }
                  : undefined
              }
              onChange={(projectName) => {
                const project = projectOptions.find((option) => option.value === projectName || option.name === projectName);
                onUpdateField("projectName", projectName);
                onUpdateField("costCenter", project?.label === projectName ? "" : (project?.label ?? ""));
                onUpdateField("projectCode", project?.label === projectName ? "" : (project?.label ?? ""));
              }}
            />
          </TransactionField>
          <TransactionField compact className="col-span-full" label="Payment Method" error={errors.paymentMethod} isRequired>
            <AppLookupDropdown
              value={values.paymentMethod}
              options={paymentTypeOptions}
              readOnly={isReadonly}
              placeholder={isReadonly ? "" : "Select Payment Method"}
              searchPlaceholder="Search Payment Method"
              emptyMessage={isPaymentTypeLookupLoading ? "Loading Payment Method options..." : "No Payment Method options found."}
              onOpen={handlePaymentTypeLookupOpen}
              addAction={
                !isReadonly && canAddPaymentType
                  ? {
                      label: "Add Payment Method",
                      onClick: onOpenPaymentTypeDrawer,
                    }
                  : undefined
              }
              onChange={(paymentType) => onPaymentTypeChange(paymentType)}
            />
          </TransactionField>
          <TransactionField
            compact
            className="@min-[36rem]/transaction-form:[--transaction-form-label-width:10rem]"
            label="Currency"
            error={errors.currency}
          >
            <AppAdvancedDropdown
              id="disbursement-voucher-currency"
              className="w-full min-w-0"
              value={values.currency}
              readOnly={isReadonly}
              isClearable={false}
              menuMinWidth={320}
              options={currencyOptions}
              placeholder={isReadonly ? "" : "Currency"}
              searchPlaceholder="Search Currency"
              onChange={(value) => onCurrencyChange(String(value))}
            />
          </TransactionField>
          <TransactionField compact label="Exchange Rate" error={errors.exchangeRate}>
            <input
              id="disbursement-voucher-exchange-rate"
              type="text"
              inputMode="decimal"
              value={isReadonly ? formatExchangeRateDisplay(values.exchangeRate) : exchangeRateInput ?? formatExchangeRateDisplay(values.exchangeRate)}
              readOnly={isReadonly}
              disabled={isReadonly || isExchangeRateLoading}
              onChange={(event) => {
                const value = formatExchangeRateInput(event.target.value);
                setExchangeRateInput(value);
                onUpdateField("exchangeRate", value);
              }}
              onFocus={() => setExchangeRateInput(formatExchangeRateDisplay(values.exchangeRate))}
              onBlur={() => {
                onUpdateField("exchangeRate", formatExchangeRateDisplay(exchangeRateInput ?? values.exchangeRate));
                setExchangeRateInput(null);
              }}
              className={`${TransactionFieldClassName} text-right tabular-nums${isReadonly || isExchangeRateLoading ? " transaction-readonly-placeholder !bg-darknavy/[0.025]" : ""}`}
              placeholder={isReadonly ? "" : "0.00"}
            />
          </TransactionField>
          <div className="col-span-full">
            <TransactionField compact label="Remarks" error={errors.remarks}>
              <AppLimitedTextarea
                value={values.remarks}
                readOnly={isReadonly}
                onChange={(event) => onUpdateField("remarks", event.target.value)}
                className={`${TransactionFieldClassName} min-h-24 max-w-full resize py-3${isReadonly ? " !bg-darknavy/[0.025]" : ""}`}
                counterMode="used"
                placeholder={isReadonly ? "" : "Enter remarks (optional)..."}
              />
            </TransactionField>
          </div>
        </div>
      </TransactionSection>
      <TransactionSection
        number={2}
        title="Voucher Information"
        collapsible
        className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields"
      >
        {bankInformation ?? (
          <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
            <div className="[&_input]:!bg-darknavy/[0.025]">
              <TransactionTextField
                compact
                value={values.voucherNo}
                isReadonly
                isRequired
                label="DV No."
                error={errors.voucherNo}
                onValueChange={() => undefined}
              />
            </div>
            <div className={isReadonly ? "[&_input]:!bg-darknavy/[0.025]" : undefined}>
              <TransactionDateField
                compact
                value={values.voucherDate}
                isReadonly={isReadonly}
                isRequired
                label="DV Date"
                error={errors.voucherDate}
                onValueChange={(value) => onUpdateField("voucherDate", value)}
              />
            </div>
            <div className="[&_input]:!bg-darknavy/[0.025]">
              <TransactionTextField
                compact
                value={values.status}
                isReadonly
                label="Status"
                error={errors.status}
                onValueChange={() => undefined}
              />
            </div>
          </div>
        )}
      </TransactionSection>
    </div>
  );
}
