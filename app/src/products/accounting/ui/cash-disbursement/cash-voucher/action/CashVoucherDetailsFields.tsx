"use client";

import { useState } from "react";
import type { CashVoucherDetailsFormProps } from "@/app/src/products/accounting/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { useCashVoucherDetailsLookups } from "@/app/src/products/accounting/hooks/cash-disbursement/cash-voucher/useCashVoucherDetailsLookups";
import { AppAdvancedDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@/app/src/shared/ui/form-controls/AppLimitedTextarea";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionTextField,
} from "@/app/src/products/accounting/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@/app/src/shared/utils/number.util";

export function CashVoucherDetailsFields({
  canAddPartyName,
  canAddProjectName,
  currencyOptions,
  errors,
  isExchangeRateLoading,
  isReadonly,
  onOpenPartyNameDrawer,
  onOpenProjectNameDrawer,
  onCurrencyChange,
  onPartyChange,
  onUpdateField,
  values,
}: CashVoucherDetailsFormProps) {
  const [partySearch, setPartySearch] = useState("");
  const [exchangeRateInput, setExchangeRateInput] = useState<string | null>(null);
  const { handlePartyLookupOpen, handleProjectLookupOpen, isPartyLookupLoading, isProjectLookupLoading, partyOptions, projectOptions } =
    useCashVoucherDetailsLookups(values, partySearch);

  return (
    <div className="grid gap-3 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-compact-fields">
        <div className="grid min-w-0 gap-3">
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

          <TransactionField label="Project Name">
            <AppLookupDropdown
              value={values.projectName}
              options={projectOptions}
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
        </div>
        <div className="mt-3">
          <TransactionField label="Remarks" error={errors.remarks}>
            <AppLimitedTextarea
              value={values.remarks}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("remarks", event.target.value)}
              className={`${TransactionFieldClassName} min-h-28 max-w-full resize py-3`}
              placeholder="Optional Remarks"
            />
          </TransactionField>
        </div>
      </TransactionSection>

      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-compact-fields">
        <div className="grid min-w-0 content-start gap-3 2xl:grid-cols-2">
          <TransactionTextField
            value={values.voucherNo}
            isReadonly
            isRequired
            label="CV No."
            error={errors.voucherNo}
            onValueChange={(value) => onUpdateField("voucherNo", value)}
            placeholder="Auto Generated CV Transaction Number"
          />
          <TransactionTextField
            value={values.voucherDate}
            isReadonly={isReadonly}
            isRequired
            label="CV Date"
            error={errors.voucherDate}
            type="date"
            onValueChange={(value) => onUpdateField("voucherDate", value)}
          />
          <TransactionField controlId="cash-voucher-currency" label="Currency" error={errors.currency} isRequired>
            <AppAdvancedDropdown
              id="cash-voucher-currency"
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
          <TransactionField controlId="cash-voucher-exchange-rate" label="Exchange Rate" error={errors.exchangeRate}>
            <input
              id="cash-voucher-exchange-rate"
              type="text"
              inputMode="decimal"
              value={isReadonly ? formatExchangeRateDisplay(values.exchangeRate) : exchangeRateInput ?? formatExchangeRateDisplay(values.exchangeRate)}
              readOnly={isReadonly}
              disabled={isExchangeRateLoading && !isReadonly}
              onChange={(event) => {
                const val = formatExchangeRateInput(event.target.value);
                setExchangeRateInput(val);
                onUpdateField("exchangeRate", val);
              }}
              onFocus={() => setExchangeRateInput(formatExchangeRateDisplay(values.exchangeRate))}
              onBlur={() => {
                onUpdateField("exchangeRate", formatExchangeRateDisplay(exchangeRateInput ?? values.exchangeRate));
                setExchangeRateInput(null);
              }}
              className={`${TransactionFieldClassName} text-right tabular-nums${isReadonly || isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
              placeholder="0.00"
            />
          </TransactionField>
          <TransactionTextField
            value={values.status}
            isReadonly
            label="Status"
            error={errors.status}
            placeholder="Open"
            onValueChange={() => undefined}
          />
        </div>
      </TransactionSection>
    </div>
  );
}
