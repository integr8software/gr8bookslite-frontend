"use client";

import { useState } from "react";
import { usePettyCashVoucherDetailsLookups } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherDetailsLookups";
import { useModuleFieldVisibility } from "@/app/src/hooks/shared/field-management/useCurrentModuleFieldManagement";
import { useDebounce } from "@/app/src/hooks/shared/useDebounce";
import { getPettyCashVoucherPartyResponsibilityCenter } from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type { PettyCashVoucherActionPageState } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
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
}: {
  canAddPartyName: boolean;
  canAddProjectName: boolean;
  canAddResponsibilityCenter: boolean;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  page: PettyCashVoucherActionPageState;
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
  } = usePettyCashVoucherDetailsLookups(page.values, debouncedPartySearch, debouncedResponsibilityCenterSearch);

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
              emptyMessage={isPartyLookupLoading ? "Loading Party Name options..." : "No Party Name options found."}
              addAction={!page.isReadonly && canAddPartyName ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
              onOpen={handlePartyLookupOpen}
              onSearchChange={setPartySearch}
              onChange={(value) => {
                const code = String(value);
                const selectedParty = partyOptions.find((option) => option.value === code || option.label === code);
                const responsibilityCenter = getPettyCashVoucherPartyResponsibilityCenter(selectedParty, responsibilityCenterOptions);

                page.updateField("partyCode", code);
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
          <TransactionTextField
            value={page.values.projectCode}
            isReadonly
            label="Project Code"
            onValueChange={(value) => page.updateField("projectCode", value)}
            placeholder="Project Code"
          />
        </div>
        {isRemarksVisible ? (
          <div className="mt-3">
            <TransactionField compact controlId="petty-cash-voucher-remarks" label="Remarks" error={page.errors.remarks}>
              <AppLimitedTextarea
                id="petty-cash-voucher-remarks"
                name="remarks"
                value={page.values.remarks}
                readOnly={isRemarksReadonly}
                maxLength={500}
                placeholder={isRemarksReadonly ? "No description" : "Enter a description or notes if needed..."}
                onChange={(event) => page.updateField("remarks", event.target.value)}
                className="resize-y"
              />
            </TransactionField>
          </div>
        ) : null}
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
