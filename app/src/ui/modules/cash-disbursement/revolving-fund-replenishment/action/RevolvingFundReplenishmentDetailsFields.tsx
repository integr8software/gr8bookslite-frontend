"use client";

import { useState } from "react";
import { createProjectCodeLookupOptions } from "@/app/src/data/modules/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { useRevolvingFundReplenishmentDetailsLookups } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund-replenishment/useRevolvingFundReplenishmentDetailsLookups";
import { useModuleFieldVisibility } from "@/app/src/hooks/shared/field-management/useCurrentModuleFieldManagement";
import { useDebounce } from "@/app/src/hooks/shared/useDebounce";
import type { RevolvingFundReplenishmentActionPageState } from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { CurrencyExchangeRateRow } from "@/app/src/ui/shared/app/CurrencyExchangeRateRow";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionTextField,
} from "@/app/src/ui/shared/transaction-setup/TransactionFormFields";
import { formatExchangeRateInput } from "@/app/src/utils/number.util";

export function RevolvingFundReplenishmentDetailsFields({
  canAddPartyName,
  onOpenPartyDrawer,
  page,
}: {
  canAddPartyName?: boolean;
  onOpenPartyDrawer: () => void;
  page: RevolvingFundReplenishmentActionPageState;
}) {
  const isRemarksVisible = useModuleFieldVisibility(["Remarks"]);
  const isRemarksReadonly = page.isReadonly || ["Saved", "Cancelled", "Closed"].includes(page.values.status);
  const [partySearch, setPartySearch] = useState("");
  const debouncedPartySearch = useDebounce(partySearch);
  const projectQuery = useProjectMaintenanceLookup();
  const projectOptions = createProjectCodeLookupOptions({
    currentProjectCode: page.values.projectCode,
    currentProjectName: page.values.projectName,
    options: projectQuery.data ?? [],
  }).map((option) => ({
    ...option,
    projectId: (projectQuery.data ?? []).find((project) => (project.projectCode || project.projectName) === option.value)?.projectId,
  }));
  const { handlePartyLookupOpen, isPartyLookupLoading, partyOptions } = useRevolvingFundReplenishmentDetailsLookups(
    page.values,
    debouncedPartySearch,
  );

  return (
    <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm shadow-darknavy/5 sm:p-5">
      <div className="grid gap-5 xl:grid-cols-3">
        {/* Column 1: Party Name & Remarks */}
        <div className="grid min-w-0 content-start gap-5">
          <TransactionField label="Party Name" error={page.errors.partyName} isRequired>
            <AppLookupDropdown
              value={page.values.partyCode}
              options={partyOptions}
              readOnly={page.isReadonly}
              placeholder="Select Party Name"
              searchPlaceholder="Search Party Name"
              emptyMessage={isPartyLookupLoading ? "Loading Party Name options..." : "No Party Name options found."}
              addAction={
                !page.isReadonly && canAddPartyName ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined
              }
              onOpen={handlePartyLookupOpen}
              onSearchChange={setPartySearch}
              onChange={(code, name) => {
                page.updateField("partyCode", code);
                page.updateField("partyId", String(partyOptions.find((option) => option.value === code)?.partyId ?? ""));
                page.updateField("partyName", name);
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
              onOpen={() => { void projectQuery.refetch(); }}
              onChange={(code, name) => {
                page.updateField("projectCode", code);
                page.updateField("projectName", name);
                page.updateField("projectId", String(projectOptions.find((option) => option.value === code)?.projectId ?? ""));
              }}
            />
          </TransactionField>

          {isRemarksVisible ? (
            <TransactionField controlId="revolving-fund-replenishment-remarks" label="Remarks" error={page.errors.remarks}>
              <AppLimitedTextarea
                id="revolving-fund-replenishment-remarks"
                name="remarks"
                value={page.values.remarks}
                readOnly={isRemarksReadonly}
                maxLength={500}
                onChange={(event) => page.updateField("remarks", event.target.value)}
                className={`${TransactionFieldClassName} min-h-24 max-w-full resize-y py-3`}
              />
            </TransactionField>
          ) : null}
        </div>

        {/* Column 2: Party Code & Currency Fields */}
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

          <CurrencyExchangeRateRow
            currencyLabel="Currency"
            currencyControlId="pcr-currency"
            currencyError={page.errors.currency}
            exchangeRateControlId="pcr-exchange-rate"
            exchangeRateError={page.errors.exchangeRate}
            currencyControl={
              <AppAdvancedDropdown
                id="pcr-currency"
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
                id="pcr-exchange-rate"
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
            label="RFR No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
            placeholder="Auto Generated RFR Transaction Number"
          />
          <TransactionTextField
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="RFR Date"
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
