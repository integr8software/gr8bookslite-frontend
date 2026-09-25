"use client";

import { useState } from "react";
import { usePettyCashReplenishmentDetailsLookups } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentDetailsLookups";
import { useModuleFieldVisibility } from "@/app/src/hooks/shared/field-management/useCurrentModuleFieldManagement";
import { useDebounce } from "@/app/src/hooks/shared/useDebounce";
import type { PettyCashReplenishmentActionPageState } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionReadOnlyFieldClassName,
  TransactionTextField,
} from "@/app/src/ui/shared/transaction-setup/TransactionFormFields";
import { TransactionSection } from "@/app/src/ui/shared/transaction-setup/TransactionSection";
import { formatExchangeRateInput } from "@/app/src/utils/number.util";

export function PettyCashReplenishmentDetailsFields({
  canAddPartyName,
  onOpenPartyDrawer,
  page,
}: {
  canAddPartyName?: boolean;
  onOpenPartyDrawer: () => void;
  page: PettyCashReplenishmentActionPageState;
}) {
  const isRemarksVisible = useModuleFieldVisibility(["Remarks"]);
  const isRemarksReadonly = page.isReadonly || ["Saved", "Cancelled", "Closed"].includes(page.values.status);
  const [partySearch, setPartySearch] = useState("");
  const debouncedPartySearch = useDebounce(partySearch);
  const { handlePartyLookupOpen, handleProjectLookupOpen, isPartyLookupLoading, isProjectLookupLoading, partyOptions, projectOptions } =
    usePettyCashReplenishmentDetailsLookups(page.values, debouncedPartySearch);

  return (
    <div className="grid gap-3 xl:grid-cols-2">
      <TransactionSection number={1} title="General Information">
        <div className="grid min-w-0 gap-3 2xl:grid-cols-2">
          <TransactionField label="Party Name" error={page.errors.partyName} isRequired>
            <AppLookupDropdown
              value={page.values.partyCode}
              options={partyOptions}
              readOnly={page.isReadonly}
              placeholder="Select Party Name"
              searchPlaceholder="Search Party Name"
              emptyMessage={isPartyLookupLoading ? "Loading Party Name options..." : "No Party Name options found."}
              addAction={!page.isReadonly && canAddPartyName ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
              onOpen={handlePartyLookupOpen}
              onSearchChange={setPartySearch}
              onChange={(code, name) => {
                page.updateField("partyCode", code);
                page.updateField("partyName", name);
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
            <input
              value={page.values.responsibilityCenter}
              readOnly
              className={TransactionReadOnlyFieldClassName}
              placeholder="Responsibility Center"
            />
          </TransactionField>
          <TransactionField label="Responsibility Center Code">
            <input
              value={page.values.responsibilityCenterCode}
              readOnly
              className={TransactionReadOnlyFieldClassName}
              placeholder="Responsibility Center Code"
            />
          </TransactionField>
          <TransactionField label="Project Name">
            <AppLookupDropdown
              value={page.values.projectCode}
              options={projectOptions}
              readOnly={page.isReadonly}
              placeholder="Select Project Name"
              searchPlaceholder="Search Project Name"
              emptyMessage={isProjectLookupLoading ? "Loading projects..." : "No projects found."}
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

          {isRemarksVisible ? (
            <TransactionField controlId="petty-cash-replenishment-remarks" label="Remarks" error={page.errors.remarks}>
              <AppLimitedTextarea
                id="petty-cash-replenishment-remarks"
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
      </TransactionSection>
      <TransactionSection number={2} title="Voucher Information">
        <div className="grid min-w-0 gap-3 2xl:grid-cols-2">
          <TransactionTextField
            value={page.values.transactionNo}
            isReadonly
            isRequired
            label="PCR No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
            placeholder="Auto Generated PCR Transaction Number"
          />
          <TransactionTextField
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="PCR Date"
            error={page.errors.documentDate}
            type="date"
            onValueChange={(value) => page.updateField("documentDate", value)}
          />
          <TransactionField label="Currency" error={page.errors.currency} isRequired>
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
          </TransactionField>
          <TransactionField label="Exchange Rate" error={page.errors.exchangeRate}>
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
          </TransactionField>
          <TransactionTextField value={page.values.status} isReadonly label="Status" onValueChange={() => undefined} />
        </div>
      </TransactionSection>
    </div>
  );
}
