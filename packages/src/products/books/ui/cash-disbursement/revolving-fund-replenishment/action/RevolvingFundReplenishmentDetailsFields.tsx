"use client";

import { FundVoucherFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundVoucherFields";
import { useState } from "react";
import { useRevolvingFundReplenishmentDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund-replenishment/useRevolvingFundReplenishmentDetailsLookups";
import { formatRevolvingFundReplenishmentExchangeRate } from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentData";
import { useModuleFieldVisibility } from "@gr8books/frontend/shared/hooks/field-management/useCurrentModuleFieldManagement";
import type { RevolvingFundReplenishmentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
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

export function RevolvingFundReplenishmentDetailsFields({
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
  page: RevolvingFundReplenishmentActionPageState;
}) {
  const isRemarksVisible = useModuleFieldVisibility(["Remarks"]);
  const isRemarksReadonly = page.isReadonly || ["Approved", "Cancelled", "Closed"].includes(page.values.status);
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
  } = useRevolvingFundReplenishmentDetailsLookups(page.values, partySearch);

  return (
    <div className="grid min-w-0 gap-2.5 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields">
        <div className="grid min-w-0 content-start gap-2.5">
          <FundVoucherFields
            classification="REVOLVING_FUND"
              statuses={["ACTIVE", "FOR_CLOSURE"]}
            fundId={page.values.fundId}
            fundCode={page.values.fundCode}
            fundName={page.values.fundName}
            custodianName={page.values.partyName}
            currency={page.values.currency}
            isReadonly={page.isReadonly}
            error={page.errors.fundId ?? page.errors.partyName}
            onSelect={(fund) => {
              // A replenishment restores one fund and is payable to its custodian (decision 2026-11-28).
              page.updateField("fundId", fund?.id ?? "");
              page.updateField("fundCode", fund?.fundCode ?? "");
              page.updateField("fundName", fund?.fundName ?? "");
              page.updateField("partyCode", fund?.custodian.code ?? "");
              page.updateField("partyName", fund?.custodian.name ?? "");
              if (!fund) return;
              page.updateField("responsibilityCenter", fund.responsibilityCenter.name);
              page.updateField("responsibilityCenterCode", fund.responsibilityCenter.code);
              if (fund.currencyCode !== page.values.currency) void page.updateCurrency(fund.currencyCode);
            }}
          />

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
            <div className="min-w-0">
              <TransactionField compact controlId="revolving-fund-replenishment-remarks" label="Remarks" error={page.errors.remarks}>
                <AppLimitedTextarea
                  placeholder={isRemarksReadonly ? "" : "Enter remarks (optional)..."}
                  id="revolving-fund-replenishment-remarks"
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
      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields">
        <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
          <TransactionTextField compact
            value={page.values.transactionNo}
            isReadonly={page.isTransactionNumberReadonly}
            isRequired
            label="RFR No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
          />
          <TransactionDateField compact
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="RFR Date"
            error={page.errors.documentDate}
            onValueChange={(value) => page.updateField("documentDate", value)}
          />
          <TransactionField compact label="Currency" error={page.errors.currency} isRequired>
            <AppAdvancedDropdown
              id="rfr-currency"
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
              id="rfr-exchange-rate"
              type="text"
              inputMode="decimal"
              value={page.isReadonly ? formatExchangeRateDisplay(page.values.exchangeRate) : page.values.exchangeRate}
              readOnly={page.isReadonly}
              disabled={page.isExchangeRateLoading && !page.isReadonly}
              onChange={(event) => page.updateField("exchangeRate", formatExchangeRateInput(event.target.value))}
              onBlur={() => page.updateField("exchangeRate", formatRevolvingFundReplenishmentExchangeRate(page.values.exchangeRate))}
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
