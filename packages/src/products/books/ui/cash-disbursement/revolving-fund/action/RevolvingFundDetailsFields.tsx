"use client";

import { useState } from "react";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { useRevolvingFundDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/revolving-fund/useRevolvingFundDetailsLookups";
import { getRevolvingFundPartyResponsibilityCenter } from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund/RevolvingFundData";
import type { RevolvingFundDetailsFieldsProps } from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionReadOnlyFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateDisplay, formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export function RevolvingFundDetailsFields({
  canAddPartyName,
  canAddProjectName,
  canAddResponsibilityCenter,
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  page,
}: RevolvingFundDetailsFieldsProps) {
  const [partySearch, setPartySearch] = useState("");
  const [responsibilityCenterSearch, setResponsibilityCenterSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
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
    <div className="grid min-w-0 gap-2.5 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-compact-fields @container min-w-0">
        <div className="grid min-w-0 gap-2.5 [&>div>div]:grid-cols-1 @min-[700px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @min-[700px]:[&>div>div]:grid-cols-[10rem_minmax(0,1fr)] @min-[700px]:[&>div:nth-child(3)>div]:grid-cols-[max-content_minmax(0,1fr)]">
          <div className="min-w-0 @min-[700px]:col-span-2">
            <TransactionField compact label="Requestor Name" error={page.errors.partyName} isRequired>
              <AppAdvancedDropdown
                value={page.values.partyCode}
                options={partyOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Requestor Name"}
                searchPlaceholder="Search Requestor Name"
                emptyMessage={isPartyLookupLoading ? "Loading Requestor Name options..." : "No Requestor Name options found."}
                addAction={
                  !page.isReadonly && canAddPartyName ? { label: "Add Requestor Name", onClick: onOpenPartyDrawer } : undefined
                }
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
          </div>

          <div className="min-w-0">
            <TransactionField compact label="Responsibility Center">
              <AppLookupDropdown
                value={page.values.responsibilityCenterCode}
                options={responsibilityCenterOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Responsibility Center"}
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
          </div>

          <div className="min-w-0">
            <TransactionField compact label="Project Name">
              <AppLookupDropdown
                value={page.values.projectCode}
                options={projectOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Project Name"}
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
          </div>
          <div className="min-w-0 @min-[700px]:col-span-2">
            <TransactionField compact controlId="revolving-fund-remarks" label="Remarks" error={page.errors.remarks}>
              <AppLimitedTextarea
                placeholder={page.isReadonly ? "" : "Enter remarks (optional)..."}
                id="revolving-fund-remarks"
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
        <div className="grid min-w-0 content-start gap-2.5 [&>div]:grid-cols-1 @min-[700px]:grid-cols-2 @min-[700px]:[&>div]:grid-cols-[7.5rem_minmax(0,1fr)]">
          <TransactionTextField compact
            value={page.values.transactionNo}
            isReadonly
            isRequired
            label="RF No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
          />

          <TransactionDateField compact
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="RF Date"
            error={page.errors.documentDate}
            onValueChange={(value) => page.updateField("documentDate", value)}
          />

          <TransactionField compact controlId="rf-currency" label="Currency" error={page.errors.currency} isRequired>
            <AppAdvancedDropdown
              id="rf-currency"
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
          <TransactionField compact controlId="rf-exchange-rate" label="Exchange Rate" error={page.errors.exchangeRate}>
            <input
              id="rf-exchange-rate"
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

          <TransactionField compact controlId="rf-status" label="Status">
            <input id="rf-status" value={page.values.status} readOnly className={TransactionReadOnlyFieldClassName} />
          </TransactionField>
        </div>
      </TransactionSection>
    </div>
  );
}
