"use client";

import { useState } from "react";
import { useRevolvingFundDetailsLookups } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund/useRevolvingFundDetailsLookups";
import { useModuleFieldVisibility } from "@/app/src/hooks/shared/field-management/useCurrentModuleFieldManagement";
import { getRevolvingFundPartyResponsibilityCenter } from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundData";
import type { RevolvingFundActionPageState } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppLookupDropdown";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionTextField,
} from "@/app/src/ui/shared/transaction-setup/TransactionFormFields";
import { formatExchangeRateInput } from "@/app/src/utils/number.util";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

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
  } = useRevolvingFundDetailsLookups(page.values, partySearch, responsibilityCenterSearch);

  return (
    <div className="grid gap-3 xl:grid-cols-2">
      <ModuleSection collapsible number={1} title="General Information">
        <div className="grid min-w-0 gap-3">
          <div className="grid min-w-0 content-start gap-3">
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
                  isResponsibilityCenterLookupLoading
                    ? "Loading Responsibility Center options..."
                    : "No Responsibility Center options found."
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
        </div>
      </ModuleSection>
      <ModuleSection collapsible number={2} title="Voucher Information">
        <div className="grid min-w-0 gap-3 2xl:grid-cols-2">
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

          <TransactionField label="Currency" error={page.errors.currency} isRequired>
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
          <TransactionField label="Exchange Rate" error={page.errors.exchangeRate}>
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

          <TransactionTextField value={page.values.status} isReadonly label="Status" onValueChange={() => undefined} />
        </div>
      </ModuleSection>
    </div>
  );
}
