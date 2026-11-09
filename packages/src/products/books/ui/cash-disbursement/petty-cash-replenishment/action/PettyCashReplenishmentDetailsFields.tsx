"use client";

import { useState } from "react";
import { usePettyCashReplenishmentDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentDetailsLookups";
import { formatPettyCashReplenishmentExchangeRate } from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import { useModuleFieldVisibility } from "@gr8books/frontend/shared/hooks/field-management/useCurrentModuleFieldManagement";
import type { PettyCashReplenishmentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";

export function PettyCashReplenishmentDetailsFields({
  canAddPartyName,
  canAddProjectName,
  canAddResponsibilityCenter,
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  page,
}: {
  canAddPartyName?: boolean;
  canAddProjectName?: boolean;
  canAddResponsibilityCenter?: boolean;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  page: PettyCashReplenishmentActionPageState;
}) {
  const isRemarksVisible = useModuleFieldVisibility(["Remarks"]);
  const isRemarksReadonly = page.isReadonly || ["Saved", "Cancelled", "Closed"].includes(page.values.status);
  const [partySearch, setPartySearch] = useState("");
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
  } = usePettyCashReplenishmentDetailsLookups(page.values, partySearch);

  return (
    <div className="grid min-w-0 gap-2.5 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-compact-fields transaction-square-compact-fields @container min-w-0">
        <div className="grid min-w-0 gap-2.5 [&>div>div]:grid-cols-1 @min-[700px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @min-[700px]:[&>div>div]:grid-cols-[10rem_minmax(0,1fr)] @min-[700px]:[&>div:nth-child(3)>div]:grid-cols-[max-content_minmax(0,1fr)]">
          <div className="min-w-0 @min-[700px]:col-span-2">
            <TransactionField compact label="Custodian Name" error={page.errors.partyName} isRequired>
              <AppLookupDropdown
                value={page.values.partyCode}
                options={partyOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Custodian Name"}
                searchPlaceholder="Search Custodian Name"
                emptyMessage={isPartyLookupLoading ? "Loading Custodian Name options..." : "No Custodian Name options found."}
                addAction={
                  !page.isReadonly && canAddPartyName ? { label: "Add Custodian Name", onClick: onOpenPartyDrawer } : undefined
                }
                onOpen={handlePartyLookupOpen}
                onSearchChange={setPartySearch}
                onChange={(code, name) => {
                  const party = partyOptions.find((option) => option.value === code);
                  page.selectParty(code, name, party);
                }}
              />
            </TransactionField>
          </div>

          <div className="min-w-0">
            <TransactionField compact label="Responsibility Center">
              <AppAdvancedDropdown
                value={page.values.responsibilityCenterCode}
                options={responsibilityCenterOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Responsibility Center"}
                searchPlaceholder="Search Responsibility Center"
                emptyMessage={
                  isResponsibilityCenterLookupLoading ? "Loading Responsibility Centers..." : "No Responsibility Centers found."
                }
                addAction={
                  !page.isReadonly && canAddResponsibilityCenter
                    ? { label: "Add Responsibility Center", onClick: onOpenResponsibilityCenterDrawer }
                    : undefined
                }
                onOpen={handleResponsibilityCenterLookupOpen}
                onChange={(value) => {
                  const code = String(value);
                  const center = responsibilityCenterOptions.find((option) => option.value === code);
                  page.updateField("responsibilityCenterCode", code);
                  page.updateField("responsibilityCenter", center?.name ?? "");
                }}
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
                emptyMessage={isProjectLookupLoading ? "Loading projects..." : "No projects found."}
                addAction={!page.isReadonly && canAddProjectName ? { label: "Add Project Name", onClick: onOpenProjectDrawer } : undefined}
                onOpen={handleProjectLookupOpen}
                onChange={(code, name) => {
                  page.updateField("projectCode", code);
                  page.updateField("projectName", name);
                  page.updateField("projectId", String(projectOptions.find((option) => option.value === code)?.projectId ?? ""));
                }}
              />
            </TransactionField>
          </div>

          {isRemarksVisible ? (
            <div className="min-w-0 @min-[700px]:col-span-2">
              <TransactionField compact controlId="petty-cash-replenishment-remarks" label="Remarks" error={page.errors.remarks}>
                <AppLimitedTextarea
                  placeholder={isRemarksReadonly ? "" : "Enter remarks (optional)..."}
                  id="petty-cash-replenishment-remarks"
                  name="remarks"
                  value={page.values.remarks}
                  readOnly={isRemarksReadonly}
                  maxLength={500}
                  onChange={(event) => page.updateField("remarks", event.target.value)}
                  className={`${TransactionFieldClassName} min-h-24 max-w-full resize-y py-3`}
                />
              </TransactionField>
            </div>
          ) : null}
        </div>
      </TransactionSection>
      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-compact-fields transaction-square-compact-fields @container min-w-0">
        <div className="grid min-w-0 content-start gap-2.5 [&>div]:grid-cols-1 @min-[700px]:grid-cols-2 @min-[700px]:[&>div]:grid-cols-[7.5rem_minmax(0,1fr)]">
          <TransactionTextField compact
            value={page.values.transactionNo}
            isReadonly
            isRequired
            label="PCR No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
          />
          <TransactionDateField compact
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="PCR Date"
            error={page.errors.documentDate}
            onValueChange={(value) => page.updateField("documentDate", value)}
          />
          <TransactionField compact label="Currency" error={page.errors.currency} isRequired>
            <AppAdvancedDropdown
              id="pcr-currency"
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
          <TransactionField compact label="Exchange Rate" error={page.errors.exchangeRate}>
            <input
              id="pcr-exchange-rate"
              type="text"
              inputMode="decimal"
              value={page.isReadonly ? formatExchangeRateDisplay(page.values.exchangeRate) : page.values.exchangeRate}
              readOnly={page.isReadonly}
              disabled={page.isExchangeRateLoading && !page.isReadonly}
              onChange={(event) => page.updateField("exchangeRate", formatExchangeRateInput(event.target.value))}
              onBlur={() => page.updateField("exchangeRate", formatPettyCashReplenishmentExchangeRate(page.values.exchangeRate))}
              className={`${TransactionFieldClassName} text-right tabular-nums${page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
              placeholder={page.isReadonly ? "" : "0.00"}
            />
          </TransactionField>
          <TransactionTextField compact value={page.values.status} isReadonly label="Status" onValueChange={() => undefined} />
        </div>
      </TransactionSection>
    </div>
  );
}
