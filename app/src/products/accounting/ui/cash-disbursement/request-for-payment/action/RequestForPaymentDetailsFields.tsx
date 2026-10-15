import { useMemo } from "react";
import {
  RequestForPaymentBankOptions,
  RequestForPaymentPartyOptions,
  RequestForPaymentProjectOptions,
  RequestForPaymentResponsibilityCenterLookupOptions,
} from "@/app/src/products/accounting/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import { createProjectCodeLookupOptions } from "@/app/src/products/accounting/data/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@/app/src/products/accounting/hooks/project-maintenance/useProjectMaintenance";
import { useTermDropdownOptions } from "@/app/src/products/accounting/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { usePaymentTypeStore } from "@/app/src/products/accounting/hooks/financial-maintenance/payment-type/usePaymentType";
import type { RequestForPaymentActionPageState } from "@/app/src/products/accounting/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { AppLimitedTextarea } from "@/app/src/shared/ui/form-controls/AppLimitedTextarea";
import { AppAdvancedDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionTextField,
} from "@/app/src/products/accounting/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateInput } from "@/app/src/shared/utils/number.util";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";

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
    <div className="grid gap-3 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-compact-fields">
        <div className="grid min-w-0 content-start gap-3">
          <TransactionField label="Party Name" error={page.errors.partyName} isRequired>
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

          <TransactionField label="Responsibility Center">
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

          <TransactionField label="Project Name">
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

          <TransactionField label="Remarks">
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
      </TransactionSection>
      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-compact-fields">
        <div className="grid min-w-0 content-start gap-3 2xl:grid-cols-2">
          <TransactionTextField
            value={page.values.transactionNo}
            isReadonly
            isRequired
            label="RFP No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
            placeholder="Auto Generated RFP Transaction Number"
          />

          <TransactionTextField
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="RFP Date"
            error={page.errors.documentDate}
            type="date"
            onValueChange={(value) => page.updateField("documentDate", value)}
          />
          <TransactionField label="Payment Method" error={page.errors.paymentTypeId} isRequired>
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
          <TransactionField label="Terms">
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
          <TransactionField controlId="rfp-currency" label="Currency" error={page.errors.currency} isRequired>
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
          <TransactionField controlId="rfp-exchange-rate" label="Exchange Rate" error={page.errors.exchangeRate}>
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

          <TransactionTextField
            value={page.values.dateNeeded}
            isReadonly={page.isReadonly}
            isRequired
            label="Date Needed"
            error={page.errors.dateNeeded}
            type="date"
            onValueChange={(value) => page.updateField("dateNeeded", value)}
          />

          <TransactionTextField value={page.values.status} isReadonly label="Status" onValueChange={() => undefined} />
          {showBankAccount ? (
            <TransactionField label="Bank Account">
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
