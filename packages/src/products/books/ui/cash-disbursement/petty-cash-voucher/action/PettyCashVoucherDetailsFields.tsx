"use client";

import { useState } from "react";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { usePettyCashVoucherDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherDetailsLookups";
import type { PettyCashVoucherDetailsFieldsProps } from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import {
  TransactionDateField,
  TransactionField,
  TransactionFieldClassName,
  TransactionReadOnlyFieldClassName,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export function PettyCashVoucherDetailsFields({
  canAddPartyName,
  canAddProjectName,
  canAddResponsibilityCenter,
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  page,
}: PettyCashVoucherDetailsFieldsProps) {
  const [partySearch, setPartySearch] = useState("");
  const [responsibilityCenterSearch, setResponsibilityCenterSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const {
    handlePartyLookupOpen,
    handlePartyAddAction,
    handlePartyChange,
    handlePartyLoading,
    handleProjectAddAction,
    handleProjectChange,
    handleProjectLoading,
    handleProjectLookupOpen,
    handleResponsibilityCenterAddAction,
    handleResponsibilityCenterChange,
    handleResponsibilityCenterLoading,
    handleResponsibilityCenterLookupOpen,
    partyOptions,
    projectOptions,
    responsibilityCenterOptions,
  } = usePettyCashVoucherDetailsLookups({
    canAddPartyName,
    canAddProjectName,
    canAddResponsibilityCenter,
    isReadonly: page.isReadonly,
    onOpenPartyDrawer,
    onOpenProjectDrawer,
    onOpenResponsibilityCenterDrawer,
    partySearch,
    projectSearch,
    responsibilityCenterSearch,
    updateField: page.updateField,
    values: page.values,
  });

  return (
    <div className="transaction-form-panels grid min-w-0 gap-3">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-form-panel transaction-compact-fields">
        <div className="grid min-w-0 content-start gap-2.5">
          <div className="min-w-0">
            <TransactionField compact label="Requestor Name" error={page.errors.partyName} isRequired>
              <AppAdvancedDropdown
                value={page.values.partyCode}
                options={partyOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Requestor Name"}
                searchPlaceholder="Search Requestor Name"
                emptyMessage={handlePartyLoading()}
                addAction={handlePartyAddAction()}
                onOpen={handlePartyLookupOpen}
                onSearchChange={setPartySearch}
                onChange={handlePartyChange}
              />
            </TransactionField>
          </div>
          <div className="min-w-0">
            <TransactionField compact label="Responsibility Center">
              <AppLookupDropdown
                value={page.values.responsibilityCenterCode}
                options={responsibilityCenterOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Responsibility Center"}
                searchPlaceholder="Search Responsibility Center"
                emptyMessage={handleResponsibilityCenterLoading()}
                addAction={handleResponsibilityCenterAddAction()}
                onOpen={handleResponsibilityCenterLookupOpen}
                onSearchChange={setResponsibilityCenterSearch}
                onChange={handleResponsibilityCenterChange}
              />
            </TransactionField>
          </div>
          <div className="min-w-0">
            <TransactionField compact label="Project Name">
              <AppLookupDropdown
                value={page.values.projectCode}
                options={projectOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Project Name"}
                searchPlaceholder="Search Project Name"
                emptyMessage={handleProjectLoading()}
                addAction={handleProjectAddAction()}
                onOpen={handleProjectLookupOpen}
                onSearchChange={setProjectSearch}
                onChange={handleProjectChange}
              />
            </TransactionField>
          </div>
          <div className="min-w-0">
            <TransactionField compact controlId="petty-cash-voucher-remarks" label="Remarks" error={page.errors.remarks}>
              <AppLimitedTextarea
                placeholder={page.isReadonly ? "" : "Enter remarks (optional)..."}
                id="petty-cash-voucher-remarks"
                name="remarks"
                value={page.values.remarks}
                readOnly={page.isReadonly}
                maxLength={500}
                onChange={(event) => page.updateField("remarks", event.target.value)}
                className="resize-y"
              />
            </TransactionField>
          </div>
        </div>
      </TransactionSection>

      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-form-panel transaction-compact-fields">
        <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
          <TransactionTextField compact
            value={page.values.transactionNo}
            isReadonly
            isRequired
            label="PCV No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
          />
          <TransactionDateField compact
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="PCV Date"
            error={page.errors.documentDate}
            onValueChange={(value) => page.updateField("documentDate", value)}
          />
          <TransactionField compact controlId="pcf-currency" label="Currency" error={page.errors.currency} isRequired>
            <AppAdvancedDropdown
              id="pcf-currency"
              className="w-full min-w-0"
              value={page.values.currency}
              readOnly={page.isReadonly}
              isClearable={false}
              menuMinWidth={320}
              options={page.currencyOptions}
              placeholder={page.isReadonly ? "" : "Currency"}
              searchPlaceholder="Search Currency"
              onChange={(value) => page.updateCurrency(String(value))}
            />
          </TransactionField>
          <TransactionField compact controlId="pcf-exchange-rate" label="Exchange Rate" error={page.errors.exchangeRate}>
            <input
              id="pcf-exchange-rate"
              type="text"
              inputMode="decimal"
              value={page.isReadonly ? formatExchangeRateDisplay(page.values.exchangeRate) : page.values.exchangeRate}
              readOnly={page.isReadonly}
              disabled={page.isExchangeRateLoading && !page.isReadonly}
              onChange={(event) => page.updateField("exchangeRate", formatExchangeRateInput(event.target.value))}
              className={`${TransactionFieldClassName} transaction-exchange-rate text-right tabular-nums${page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
              placeholder={page.isReadonly ? "" : "0.00"}
            />
          </TransactionField>
          <TransactionField compact controlId="pcv-status" label="Status">
            <input id="pcv-status" value={page.values.status} readOnly className={TransactionReadOnlyFieldClassName} />
          </TransactionField>
        </div>
      </TransactionSection>
    </div>
  );
}
