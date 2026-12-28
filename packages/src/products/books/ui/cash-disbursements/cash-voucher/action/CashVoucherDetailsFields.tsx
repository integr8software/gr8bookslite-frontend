"use client";

import { useState } from "react";
import type { CashVoucherDetailsFormProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { useCashVoucherDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherDetailsLookups";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";

export function CashVoucherDetailsFields({
  cashAccountCode = "",
  cashAccountOptions = [],
  showCashAccount = true,
  onCashAccountChange,
  canAddPartyName,
  canAddProjectName,
  currencyOptions,
  errors,
  isExchangeRateLoading,
  isReadonly,
  isTransactionNumberReadonly,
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
    <div className="grid gap-2.5 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields">
        <div className="grid min-w-0 gap-2.5">
          <TransactionField compact label="Party Name" error={errors.partyName} isRequired>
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

          <TransactionField compact label="Project Name">
            <AppLookupDropdown
              value={values.projectName}
              options={projectOptions}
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
        </div>
        <div className="mt-3">
          <TransactionField compact label="Remarks" error={errors.remarks}>
            <AppLimitedTextarea
              value={values.remarks}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("remarks", event.target.value)}
              className={`${TransactionFieldClassName} min-h-28 max-w-full resize py-3`}
              placeholder={isReadonly ? "" : "Enter remarks (optional)..."}
            />
          </TransactionField>
        </div>
      </TransactionSection>

      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields">
        <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
          <TransactionTextField compact
            value={values.voucherNo}
            isReadonly={isTransactionNumberReadonly}
            isRequired
            label="CV No."
            error={errors.voucherNo}
            onValueChange={(value) => onUpdateField("voucherNo", value)}
          />
          <TransactionDateField compact
            value={values.voucherDate}
            isReadonly={isReadonly}
            isRequired
            label="CV Date"
            error={errors.voucherDate}
            onValueChange={(value) => onUpdateField("voucherDate", value)}
          />
          <TransactionField compact controlId="cash-voucher-currency" label="Currency" error={errors.currency} isRequired>
            <AppAdvancedDropdown
              id="cash-voucher-currency"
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
          <TransactionField compact controlId="cash-voucher-exchange-rate" label="Exchange Rate" error={errors.exchangeRate}>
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
              placeholder={isReadonly ? "" : "0.00"}
            />
          </TransactionField>
          {showCashAccount && (
            <TransactionField compact controlId="cash-voucher-cash-account" label="Cash Account" error={errors.lineEntries} isRequired>
              <AppAdvancedDropdown
                id="cash-voucher-cash-account"
                className="w-full min-w-0"
                value={cashAccountCode}
                readOnly={isReadonly}
                isClearable={false}
                menuMinWidth={320}
                options={cashAccountOptions}
                placeholder={isReadonly ? "" : "Select Cash Account"}
                searchPlaceholder="Search account code or title"
                onChange={(value) => onCashAccountChange?.(String(value))}
              />
            </TransactionField>
          )}
          <TransactionTextField compact
            value={values.status}
            isReadonly
            label="Status"
            error={errors.status}
            onValueChange={() => undefined}
          />
        </div>
      </TransactionSection>
    </div>
  );
}
