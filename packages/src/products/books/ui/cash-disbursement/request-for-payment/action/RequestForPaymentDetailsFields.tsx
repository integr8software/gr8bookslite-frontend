import { useMemo } from "react";
import {
  RequestForPaymentBankOptions,
  RequestForPaymentPartyOptions,
  RequestForPaymentProjectOptions,
  RequestForPaymentResponsibilityCenterLookupOptions,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import { createProjectCodeLookupOptions } from "@gr8books/frontend/products/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import type { RequestForPaymentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export function RequestForPaymentDetailsFields({
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  page,
}: {
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  page: RequestForPaymentActionPageState;
}) {
  const projectQuery = useProjectMaintenanceLookup();
  const termsQuery = useTermDropdownOptions();
  const paymentTypeStore = usePaymentTypeStore();
  const projectOptions = useMemo(() => {
    const dynamicOptions = createProjectCodeLookupOptions({
      currentProjectCode: page.values.projectCode,
      currentProjectName: page.values.projectName,
      options: projectQuery.data ?? [],
    });
    return dynamicOptions.length > 0 ? dynamicOptions : RequestForPaymentProjectOptions;
  }, [page.values.projectCode, page.values.projectName, projectQuery.data]);
  const termOptions = useMemo(() => {
    const options = termsQuery.options.map((term) => ({ label: term.name, name: term.name, value: term.value }));
    if (page.values.termId && !options.some((term) => term.value === page.values.termId)) {
      options.unshift({
        label: page.values.termName || page.values.termId,
        name: page.values.termName || page.values.termId,
        value: page.values.termId,
      });
    }
    return options;
  }, [page.values.termId, page.values.termName, termsQuery.options]);
  const paymentTypeOptions = useMemo(() => {
    const options = paymentTypeStore.paymentTypes
      .filter((type) => type.status === "Active")
      .map((type) => ({ label: type.paymentType, name: type.paymentType, value: type.id }));
    const selectedValue = page.values.paymentTypeId || page.values.paymentTypeName || "";
    if (selectedValue && !options.some((type) => type.value === selectedValue)) {
      options.unshift({
        label: page.values.paymentTypeName || selectedValue,
        name: page.values.paymentTypeName || selectedValue,
        value: selectedValue,
      });
    }
    return options;
  }, [page.values.paymentTypeId, page.values.paymentTypeName, paymentTypeStore.paymentTypes]);
  const selectedPaymentType = paymentTypeStore.paymentTypes.find((type) => type.id === page.values.paymentTypeId);
  const showBankAccount = selectedPaymentType
    ? selectedPaymentType.type === "Check" || selectedPaymentType.type === "Bank Transfer"
    : /check|bank transfer/i.test(page.values.paymentTypeName ?? "");

  return (
    <div className="grid gap-2.5 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-compact-fields transaction-square-compact-fields @container min-w-0">
        <div className="grid min-w-0 gap-2.5 [&>div>div]:grid-cols-1 @min-[700px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @min-[700px]:[&>div>div]:grid-cols-[10rem_minmax(0,1fr)] @min-[700px]:[&>div:nth-child(3)>div]:grid-cols-[max-content_minmax(0,1fr)]">
          <div className="min-w-0 @min-[700px]:col-span-2">
            <TransactionField compact label="Party Name" error={page.errors.partyName} isRequired>
              <AppLookupDropdown
                value={page.values.partyCode}
                options={RequestForPaymentPartyOptions}
                readOnly={page.isReadonly}
                placeholder="Select Party Name"
                searchPlaceholder="Search Party Name"
                addAction={!page.isReadonly ? { label: "Add Payee", onClick: onOpenPartyDrawer } : undefined}
                onChange={(code, name) => {
                  page.updateField("partyCode", code);
                  page.updateField("partyName", name);
                }}
              />
            </TransactionField>
          </div>

          <div className="min-w-0">
            <TransactionField compact label="Responsibility Center">
              <AppLookupDropdown
                value={page.values.responsibilityCenterCode}
                options={RequestForPaymentResponsibilityCenterLookupOptions}
                readOnly={page.isReadonly}
                placeholder="Select Responsibility Center"
                searchPlaceholder="Search Responsibility Center"
                addAction={
                  !page.isReadonly
                    ? { label: "Add Responsibility Center", onClick: onOpenResponsibilityCenterDrawer }
                    : undefined
                }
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
                placeholder="Select Project Name"
                searchPlaceholder="Search Project Name"
                emptyMessage={projectQuery.isLoading ? "Loading Project Name options..." : "No Project Name options found."}
                addAction={!page.isReadonly ? { label: "Add Project", onClick: onOpenProjectDrawer } : undefined}
                onChange={(code, name) => {
                  page.updateField("projectCode", code);
                  page.updateField("projectName", name);
                }}
              />
            </TransactionField>
          </div>

          <div className="min-w-0 @min-[700px]:col-span-2">
            <TransactionField compact label="Remarks">
              <AppLimitedTextarea
                value={page.values.remarks}
                readOnly={page.isReadonly}
                maxLength={500}
                onChange={(event) => page.updateField("remarks", event.target.value)}
                className={`${TransactionFieldClassName} min-h-24 max-w-full resize-y py-3`}
                placeholder="Optional Remarks"
              />
            </TransactionField>
          </div>
        </div>
      </TransactionSection>
      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-compact-fields transaction-square-compact-fields @container min-w-0">
        <div className="grid min-w-0 content-start gap-2.5 [&>div]:grid-cols-1 @min-[700px]:grid-cols-2 @min-[700px]:[&>div]:grid-cols-[7.5rem_minmax(0,1fr)]">
          <TransactionTextField compact
            value={page.values.transactionNo}
            isReadonly
            isRequired
            label="RFP No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
            placeholder="Auto Generated RFP Transaction Number"
          />

          <TransactionDateField compact
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="RFP Date"
            error={page.errors.documentDate}
            onValueChange={(value) => page.updateField("documentDate", value)}
          />
          <TransactionField compact label="Payment Method" error={page.errors.paymentTypeId} isRequired>
            <AppAdvancedDropdown
              value={page.values.paymentTypeId || page.values.paymentTypeName || ""}
              options={paymentTypeOptions}
              readOnly={page.isReadonly}
              placeholder="Select Payment Method"
              searchPlaceholder="Search Payment Method"
              onChange={(value) => {
                const paymentTypeId = String(value ?? "");
                const type = paymentTypeOptions.find((option) => option.value === paymentTypeId);
                page.updateField("paymentTypeId", paymentTypeId);
                page.updateField("paymentTypeName", type?.name ?? "");
              }}
            />
          </TransactionField>
          <TransactionField compact label="Terms">
            <AppAdvancedDropdown
              value={page.values.termId ?? ""}
              options={termOptions}
              readOnly={page.isReadonly}
              placeholder="Select Terms"
              searchPlaceholder="Search Terms"
              onChange={(value) => {
                const termId = String(value ?? "");
                const term = termOptions.find((option) => option.value === termId);
                page.updateField("termId", termId);
                page.updateField("termName", term?.name ?? "");
              }}
            />
          </TransactionField>
          <TransactionField compact controlId="rfp-currency" label="Currency" error={page.errors.currency} isRequired>
            <AppAdvancedDropdown
              id="rfp-currency"
              className="w-full min-w-0"
              value={page.values.currency}
              readOnly={page.isReadonly}
              isClearable={false}
              options={page.currencyOptions}
              placeholder="Currency"
              searchPlaceholder="Search Currency"
              onChange={(value) => page.updateCurrency(String(value))}
            />
          </TransactionField>
          <TransactionField compact controlId="rfp-exchange-rate" label="Exchange Rate" error={page.errors.exchangeRate}>
            <input
              id="rfp-exchange-rate"
              type="text"
              inputMode="decimal"
              value={page.values.exchangeRate}
              readOnly={page.isReadonly}
              disabled={page.isExchangeRateLoading && !page.isReadonly}
              onChange={(event) => page.updateField("exchangeRate", formatExchangeRateInput(event.target.value))}
              className={`${TransactionFieldClassName} text-right tabular-nums${
                page.isReadonly || page.isExchangeRateLoading ? " transaction-readonly-placeholder" : ""
              }`}
              placeholder="0.00"
            />
          </TransactionField>

          <TransactionDateField compact
            value={page.values.dateNeeded}
            isReadonly={page.isReadonly}
            isRequired
            label="Date Needed"
            error={page.errors.dateNeeded}
            onValueChange={(value) => page.updateField("dateNeeded", value)}
          />

          <TransactionTextField compact value={page.values.status} isReadonly label="Status" onValueChange={() => undefined} />
          {showBankAccount ? (
            <TransactionField compact label="Bank Account">
              <AppLookupDropdown
                value={page.values.bankAccountNo ?? ""}
                options={RequestForPaymentBankOptions}
                readOnly={page.isReadonly}
                placeholder="Select Bank Account"
                searchPlaceholder="Search Bank Account"
                onChange={(code, name) => {
                  page.updateField("bankAccountNo", code);
                  page.updateField("bankName", name);
                }}
              />
            </TransactionField>
          ) : null}
        </div>
      </TransactionSection>
    </div>
  );
}
