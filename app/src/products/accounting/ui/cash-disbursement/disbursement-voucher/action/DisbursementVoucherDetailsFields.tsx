import { useMemo, useState } from "react";
import type { DisbursementVoucherDetailsFormProps } from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  createVoucherPaymentTypeOptions,
  useDisbursementVoucherDetailsLookups,
} from "@/app/src/products/accounting/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherDetailsLookups";
import { useDebounce } from "@/app/src/shared/hooks/useDebounce";
import { AppAdvancedDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@/app/src/shared/ui/form-controls/AppLimitedTextarea";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@/app/src/products/accounting/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateInput } from "@/app/src/shared/utils/number.util";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";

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
    <div className="grid min-w-0 gap-4 xl:grid-cols-2">
      <TransactionSection number={1} title="Supplier & Payment Information" collapsible className="transaction-compact-fields">
        <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5 xl:grid-cols-2">
          <TransactionField label="Party Name" error={errors.partyName} isRequired>
            <AppLookupDropdown
              value={values.partyCode}
              options={partyOptions}
              readOnly={isReadonly}
              placeholder="Select Party Name"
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
          <TransactionField label="Payment Method" error={errors.paymentMethod} isRequired>
            <AppLookupDropdown
              value={values.paymentMethod}
              options={paymentTypeOptions}
              readOnly={isReadonly}
              placeholder="Select Payment Method"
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
          <TransactionField label="Project Name">
            <AppLookupDropdown
              value={values.projectName}
              options={projectOptions}
              showSelectedDetails
              readOnly={isReadonly}
              placeholder="Select Project Name"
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
          <TransactionField label="Currency" error={errors.currency}>
            <AppAdvancedDropdown
              id="disbursement-voucher-currency"
              className="w-full min-w-0"
              value={values.currency}
              readOnly={isReadonly}
              isClearable={false}
              menuMinWidth={320}
              options={currencyOptions}
              placeholder="Currency"
              searchPlaceholder="Search Currency"
              onChange={(value) => onCurrencyChange(String(value))}
            />
          </TransactionField>
          <TransactionField label="Exchange Rate" error={errors.exchangeRate}>
            <input
              id="disbursement-voucher-exchange-rate"
              type="text"
              inputMode="decimal"
              value={values.exchangeRate || ""}
              readOnly={isReadonly}
              disabled={isReadonly || isExchangeRateLoading}
              onChange={(event) => onUpdateField("exchangeRate", formatExchangeRateInput(event.target.value))}
              className={`${TransactionFieldClassName} text-right tabular-nums${isReadonly || isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
              placeholder="0.00"
            />
          </TransactionField>
          <div className="2xl:col-span-2">
            <TransactionField label="Remarks" error={errors.remarks}>
              <AppLimitedTextarea
                value={values.remarks}
                readOnly={isReadonly}
                onChange={(event) => onUpdateField("remarks", event.target.value)}
                className={`${TransactionFieldClassName} min-h-24 max-w-full resize py-3`}
                counterMode="used"
                placeholder="Optional Remarks"
              />
            </TransactionField>
          </div>
        </div>
      </TransactionSection>
      <TransactionSection number={2} title="Voucher Information" collapsible className="transaction-compact-fields">
        {bankInformation ?? (
          <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5 md:grid-cols-2">
            <TransactionTextField value={values.voucherNo} isReadonly isRequired label="DV No." error={errors.voucherNo} onValueChange={() => undefined} placeholder="Auto Generated DV Transaction Number" />
            <TransactionDateField value={values.voucherDate} isReadonly={isReadonly} isRequired label="DV Date" error={errors.voucherDate} onValueChange={(value) => onUpdateField("voucherDate", value)} />
            <TransactionTextField value={values.status} isReadonly label="Status" error={errors.status} onValueChange={() => undefined} />
          </div>
        )}
      </TransactionSection>
    </div>
  );
}
