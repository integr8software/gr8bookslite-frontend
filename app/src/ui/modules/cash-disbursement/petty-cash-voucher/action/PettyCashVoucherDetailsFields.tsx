"use client";

import { useState } from "react";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { usePettyCashVoucherDetailsLookups } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherDetailsLookups";
import { useDebounce } from "@/app/src/hooks/shared/useDebounce";
import type { PettyCashVoucherDetailsFieldsProps } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppLookupDropdown";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionReadOnlyFieldClassName,
  TransactionTextField,
} from "@/app/src/ui/shared/transaction-setup/TransactionFormFields";
import { formatExchangeRateInput } from "@/app/src/utils/number.util";
import { TransactionSection } from "@/app/src/ui/shared/transaction-setup/TransactionSection";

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
  const debouncedPartySearch = useDebounce(partySearch, 500);
  const debouncedResponsibilityCenterSearch = useDebounce(responsibilityCenterSearch, 500);
  const debouncedProjectSearch = useDebounce(projectSearch, 500);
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
    partySearch: debouncedPartySearch,
    projectSearch: debouncedProjectSearch,
    responsibilityCenterSearch: debouncedResponsibilityCenterSearch,
    updateField: page.updateField,
    values: page.values,
  });

  return (
    <div className="grid gap-3 xl:grid-cols-2">
      <TransactionSection number={1} title="General Information">
        <div className="grid min-w-0 gap-3 2xl:grid-cols-2">
          <TransactionField label="Party Name" error={page.errors.partyName} isRequired>
            <AppAdvancedDropdown
              value={page.values.partyCode}
              options={partyOptions}
              readOnly={page.isReadonly}
              placeholder="Select Party Name"
              searchPlaceholder="Search Party Name"
              emptyMessage={handlePartyLoading()}
              addAction={handlePartyAddAction()}
              onOpen={handlePartyLookupOpen}
              onSearchChange={setPartySearch}
              onChange={handlePartyChange}
            />
          </TransactionField>
          <TransactionTextField
            value={page.values.partyCode}
            isReadonly
            isRequired
            label="Party Code"
            error={page.errors.partyCode}
            onValueChange={(value) => page.updateField("partyCode", value)}
            placeholder="Party Code"
          />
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
          <TransactionTextField
            value={page.values.responsibilityCenterCode}
            isReadonly
            label="Responsibility Center Code"
            onValueChange={(value) => page.updateField("responsibilityCenterCode", value)}
            placeholder="Responsibility Center Code"
          />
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
          <TransactionTextField
            value={page.values.projectCode}
            isReadonly
            label="Project Code"
            onValueChange={(value) => page.updateField("projectCode", value)}
            placeholder="Project Code"
          />
        </div>
        <div className="mt-3">
          <TransactionField compact controlId="petty-cash-voucher-remarks" label="Remarks" error={page.errors.remarks}>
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
      </TransactionSection>

      <TransactionSection number={2} title="Voucher Information">
        <div className="grid min-w-0 content-start gap-3">
          <div className="grid gap-3 2xl:grid-cols-2">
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
          </div>
          <div className="grid gap-3 2xl:grid-cols-2">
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
                value={page.values.exchangeRate}
                readOnly={page.isReadonly}
                disabled={page.isReadonly || page.isExchangeRateLoading}
                onChange={(event) => page.updateField("exchangeRate", formatExchangeRateInput(event.target.value))}
                className={`${TransactionFieldClassName} text-right tabular-nums${page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
                placeholder="0.00"
              />
            </TransactionField>
            <div className="2xl:col-span-2">
              <TransactionField compact controlId="pcv-status" label="Status">
                <input id="pcv-status" value={page.values.status} readOnly className={TransactionReadOnlyFieldClassName} />
              </TransactionField>
            </div>
          </div>
        </div>
      </TransactionSection>
    </div>
  );
}
