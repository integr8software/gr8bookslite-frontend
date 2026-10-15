"use client";

import { useState } from "react";
import { AppLimitedTextarea } from "@/app/src/shared/ui/form-controls/AppLimitedTextarea";
import { usePettyCashVoucherDetailsLookups } from "@/app/src/products/accounting/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherDetailsLookups";
import type { PettyCashVoucherDetailsFieldsProps } from "@/app/src/products/accounting/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { AppAdvancedDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionReadOnlyFieldClassName,
  TransactionTextField,
} from "@/app/src/products/accounting/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@/app/src/shared/utils/number.util";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";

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
    <div className="grid min-w-0 gap-3 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-compact-fields @container min-w-0">
        <div className="grid min-w-0 gap-3 [&>div>div]:grid-cols-1 @min-[700px]:grid-cols-2 @min-[700px]:[&>div>div]:grid-cols-[10rem_minmax(0,1fr)]">
          <div className="min-w-0 @min-[700px]:col-span-2">
            <TransactionField label="Party/Requestor Name" error={page.errors.partyName} isRequired>
              <AppAdvancedDropdown
                value={page.values.partyCode}
                options={partyOptions}
                readOnly={page.isReadonly}
                placeholder="Select Party/Requestor Name"
                searchPlaceholder="Search Party/Requestor Name"
                emptyMessage={handlePartyLoading()}
                addAction={handlePartyAddAction()}
                onOpen={handlePartyLookupOpen}
                onSearchChange={setPartySearch}
                onChange={handlePartyChange}
              />
            </TransactionField>
          </div>
          <div className="min-w-0">
            <TransactionField label="Responsibility Center">
              <AppLookupDropdown
                value={page.values.responsibilityCenterCode}
                options={responsibilityCenterOptions}
                readOnly={page.isReadonly}
                placeholder="Select Responsibility Center"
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
            <TransactionField label="Project Name">
              <AppLookupDropdown
                value={page.values.projectCode}
                options={projectOptions}
                readOnly={page.isReadonly}
                placeholder="Select Project Name"
                searchPlaceholder="Search Project Name"
                emptyMessage={handleProjectLoading()}
                addAction={handleProjectAddAction()}
                onOpen={handleProjectLookupOpen}
                onSearchChange={setProjectSearch}
                onChange={handleProjectChange}
              />
            </TransactionField>
          </div>
          <div className="min-w-0 @min-[700px]:col-span-2">
            <TransactionField controlId="petty-cash-voucher-remarks" label="Remarks" error={page.errors.remarks}>
              <AppLimitedTextarea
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

      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-compact-fields @container min-w-0">
        <div className="grid min-w-0 content-start gap-3 [&>div]:grid-cols-1 @min-[700px]:grid-cols-2 @min-[700px]:[&>div]:grid-cols-[6.5rem_minmax(0,1fr)]">
          <TransactionTextField
            value={page.values.transactionNo}
            isReadonly
            isRequired
            label="PCV No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
            placeholder="Auto Generated PCV Transaction Number"
          />
          <TransactionTextField
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="PCV Date"
            error={page.errors.documentDate}
            type="date"
            onValueChange={(value) => page.updateField("documentDate", value)}
          />
          <TransactionField controlId="pcf-currency" label="Currency" error={page.errors.currency} isRequired>
            <AppAdvancedDropdown
              id="pcf-currency"
              className="w-full min-w-0"
              value={page.values.currency}
              readOnly={page.isReadonly}
              isClearable={false}
              menuMinWidth={320}
              options={page.currencyOptions}
              placeholder="Currency"
              searchPlaceholder="Search Currency"
              onChange={(value) => page.updateCurrency(String(value))}
            />
          </TransactionField>
          <TransactionField controlId="pcf-exchange-rate" label="Exchange Rate" error={page.errors.exchangeRate}>
            <input
              id="pcf-exchange-rate"
              type="text"
              inputMode="decimal"
              value={page.isReadonly ? formatExchangeRateDisplay(page.values.exchangeRate) : page.values.exchangeRate}
              readOnly={page.isReadonly}
              disabled={page.isExchangeRateLoading && !page.isReadonly}
              onChange={(event) => page.updateField("exchangeRate", formatExchangeRateInput(event.target.value))}
              className={`${TransactionFieldClassName} transaction-exchange-rate text-right tabular-nums${page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
              placeholder="0.00"
            />
          </TransactionField>
          <TransactionField controlId="pcv-status" label="Status">
            <input id="pcv-status" value={page.values.status} readOnly className={TransactionReadOnlyFieldClassName} />
          </TransactionField>
        </div>
      </TransactionSection>
    </div>
  );
}
