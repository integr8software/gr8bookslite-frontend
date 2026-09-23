"use client";

import { useState } from "react";
import { useRevolvingFundDetailsLookups } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund/useRevolvingFundDetailsLookups";
import { useModuleFieldVisibility } from "@/app/src/hooks/shared/field-management/useCurrentModuleFieldManagement";
import { useDebounce } from "@/app/src/hooks/shared/useDebounce";
import { getRevolvingFundPartyResponsibilityCenter } from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundData";
import type { RevolvingFundActionPageState } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { CurrencyExchangeRateRow } from "@/app/src/ui/shared/app/CurrencyExchangeRateRow";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppLookupDropdown";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionTextField,
} from "@/app/src/ui/shared/transaction-setup/TransactionFormFields";
import { formatExchangeRateInput } from "@/app/src/utils/number.util";

export function RevolvingFundDetailsFields({
  canAddPartyName,
  canAddProjectName,
  canAddResponsibilityCenter,
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  page,
}: {
  canAddPartyName: boolean;
  canAddProjectName: boolean;
  canAddResponsibilityCenter: boolean;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  page: RevolvingFundActionPageState;
}) {
  const isRemarksVisible = useModuleFieldVisibility(["Remarks"]);
  const isRemarksReadonly = page.isReadonly || ["Posted", "Cancelled", "Closed"].includes(page.values.status);
  const [partySearch, setPartySearch] = useState("");
  const [responsibilityCenterSearch, setResponsibilityCenterSearch] = useState("");
  const debouncedPartySearch = useDebounce(partySearch, 500);
  const debouncedResponsibilityCenterSearch = useDebounce(responsibilityCenterSearch, 500);
  const {
    handlePartyLookupOpen,
    handleProjectLookupOpen,
    handleResponsibilityCenterLookupOpen,
    isPartyLookupLoading,
    isProjectLookupLoading,
    isResponsibilityCenterLookupLoading,
    partyOptions,
    projectOptions,
    responsibilityCenterOptions,
  } = useRevolvingFundDetailsLookups(page.values, debouncedPartySearch, debouncedResponsibilityCenterSearch);

  return (
    <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5 sm:p-5">
      <div className="grid gap-5 xl:grid-cols-3">
        {/* Column 1: Name & Lookup Fields */}
        <div className="grid min-w-0 content-start gap-5">
          <TransactionField label="Party Name" error={page.errors.partyName} isRequired>
            <AppAdvancedDropdown
              value={page.values.partyCode}
              options={partyOptions}
              readOnly={page.isReadonly}
              placeholder="Select Party Name"
              searchPlaceholder="Search Party Name"
              emptyMessage={isPartyLookupLoading ? "Loading Party Name options..." : "No Party Name options found."}
              addAction={!page.isReadonly && canAddPartyName ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
              onOpen={handlePartyLookupOpen}
              onSearchChange={setPartySearch}
              onChange={(value) => {
                const code = String(value);
                const selectedParty = partyOptions.find((option) => option.value === code || option.label === code);
                const responsibilityCenter = getRevolvingFundPartyResponsibilityCenter(selectedParty, responsibilityCenterOptions);

                page.updateField("partyCode", code);
                page.updateField("partyId", String(selectedParty?.partyId ?? ""));
                page.updateField("partyName", selectedParty?.name ?? "");
                if (!selectedParty) {
                  page.updateField("responsibilityCenterCode", "");
                  page.updateField("responsibilityCenter", "");
                  return;
                }
                if (responsibilityCenter.responsibilityCenterCode || responsibilityCenter.responsibilityCenter) {
                  page.updateField("responsibilityCenterCode", responsibilityCenter.responsibilityCenterCode);
                  page.updateField("responsibilityCenter", responsibilityCenter.responsibilityCenter);
                } else {
                  page.updateField("responsibilityCenterCode", "");
                  page.updateField("responsibilityCenter", "");
                }
              }}
            />
          </TransactionField>

          <TransactionField label="Responsibility Center">
            <AppLookupDropdown
              value={page.values.responsibilityCenterCode}
              options={responsibilityCenterOptions}
              readOnly={page.isReadonly}
              placeholder="Select Responsibility Center"
              searchPlaceholder="Search Responsibility Center"
              emptyMessage={
                isResponsibilityCenterLookupLoading ? "Loading Responsibility Center options..." : "No Responsibility Center options found."
              }
              addAction={
                !page.isReadonly && canAddResponsibilityCenter
                  ? { label: "Add Responsibility Center", onClick: onOpenResponsibilityCenterDrawer }
                  : undefined
              }
              onOpen={handleResponsibilityCenterLookupOpen}
              onSearchChange={setResponsibilityCenterSearch}
              onChange={(code, name) => {
                page.updateField("responsibilityCenterCode", code);
                page.updateField("responsibilityCenter", name);
              }}
            />
          </TransactionField>

          <TransactionField label="Project Name">
            <AppLookupDropdown
              value={page.values.projectCode}
              options={projectOptions}
              readOnly={page.isReadonly}
              placeholder="Select Project Name"
              searchPlaceholder="Search Project Name"
              emptyMessage={isProjectLookupLoading ? "Loading Project Name options..." : "No Project Name options found."}
              addAction={!page.isReadonly && canAddProjectName ? { label: "Add Project Name", onClick: onOpenProjectDrawer } : undefined}
              onOpen={handleProjectLookupOpen}
              onChange={(code, name) => {
                page.updateField("projectCode", code);
                page.updateField("projectName", name);
                page.updateField("projectId", String(projectOptions.find((option) => option.value === code)?.projectId ?? ""));
              }}
            />
          </TransactionField>

          {isRemarksVisible ? (
            <TransactionField controlId="revolving-fund-remarks" label="Remarks" error={page.errors.remarks}>
              <AppLimitedTextarea
                id="revolving-fund-remarks"
                name="remarks"
                value={page.values.remarks}
                readOnly={isRemarksReadonly}
                maxLength={500}
                placeholder={isRemarksReadonly ? "No description" : "Enter a description or notes if needed..."}
                onChange={(event) => page.updateField("remarks", event.target.value)}
                className={`${TransactionFieldClassName} min-h-24 max-w-full resize-y py-3`}
              />
            </TransactionField>
          ) : null}
        </div>

        {/* Column 2: Aligned Code & Financial Fields */}
        <div className="grid min-w-0 content-start gap-5">
          <TransactionTextField
            value={page.values.partyCode}
            isReadonly
            isRequired
            label="Party Code"
            error={page.errors.partyCode}
            onValueChange={(value) => page.updateField("partyCode", value)}
            placeholder="Party Code"
          />

          <TransactionTextField
            value={page.values.responsibilityCenterCode}
            isReadonly
            label="Responsibility Center Code"
            onValueChange={(value) => page.updateField("responsibilityCenterCode", value)}
            placeholder="Responsibility Center Code"
          />

          <TransactionTextField
            value={page.values.projectCode}
            isReadonly
            label="Project Code"
            onValueChange={(value) => page.updateField("projectCode", value)}
            placeholder="Project Code"
          />

          <CurrencyExchangeRateRow
            currencyLabel="Currency"
            currencyControlId="pcf-currency"
            currencyError={page.errors.currency}
            exchangeRateControlId="pcf-exchange-rate"
            exchangeRateError={page.errors.exchangeRate}
            currencyControl={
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
            }
            exchangeRateControl={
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
            }
          />
        </div>

        {/* Column 3: Transaction Identity & Status */}
        <div className="grid min-w-0 content-start gap-5">
          <TransactionTextField
            value={page.values.transactionNo}
            isReadonly
            isRequired
            label="RF No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
            placeholder="Auto Generated RF Transaction Number"
          />

          <TransactionTextField
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="RF Date"
            error={page.errors.documentDate}
            type="date"
            onValueChange={(value) => page.updateField("documentDate", value)}
          />

          <TransactionTextField value={page.values.status} isReadonly label="Status" onValueChange={() => undefined} />
        </div>
      </div>
    </section>
  );
}
