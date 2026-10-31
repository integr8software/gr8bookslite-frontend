import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchModuleSettings, type CashAdvanceSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { useCashAdvanceDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceDetailsLookups";
import type { CashAdvanceFormErrors, CashAdvanceFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionReadOnlyFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { useModuleFieldVisibility } from "@gr8books/frontend/shared/hooks/field-management/useCurrentModuleFieldManagement";

export function CashAdvanceDetailsFields({
  currencyOptions,
  errors = {},
  isExchangeRateLoading,
  isReadonly,
  statusLabel,
  onOpenPartyDrawer,
  onOpenBankDrawer,
  onOpenPaymentTypeDrawer,
  onOpenProjectDrawer,
  onUpdateCurrency,
  onUpdateField,
  projectOptions,
  values,
}: {
  currencyOptions: AppAdvancedDropdownOption[];
  errors?: CashAdvanceFormErrors;
  isExchangeRateLoading: boolean;
  isReadonly: boolean;
  statusLabel?: string;
  onOpenPartyDrawer: () => void;
  onOpenBankDrawer: () => void;
  onOpenPaymentTypeDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onUpdateCurrency: (currencyCode: string) => void;
  projectOptions: AppAdvancedDropdownOption[];
  values: CashAdvanceFormValues;
  onUpdateField: <Key extends keyof CashAdvanceFormValues>(key: Key, value: CashAdvanceFormValues[Key]) => void;
}) {
  const [dueSettings, setDueSettings] = useState<CashAdvanceSettings | null>(null);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const isRemarksVisible = useModuleFieldVisibility(["Remarks"]);
  useEffect(() => {
    let mounted = true;
    fetchModuleSettings(activeBranchId).then((data) => { if (mounted) setDueSettings(data.cashAdvance); }).catch(() => {});
    return () => { mounted = false; };
  }, [activeBranchId]);
  const dateNeededAt = (isReadonly && values.dateNeededAt) || (values.documentDate && dueSettings
    ? new Date(new Date(`${values.documentDate}T00:00:00Z`).getTime() + dueSettings.dueOffset * (dueSettings.dueOffsetUnit === "DAYS" ? 24 : 1) * 3600000).toISOString()
    : "");
  const {
    accountOptions,
    isPartyLookupLoading,
    isPaymentTypeLookupLoading,
    partyOptions,
    paymentTypeOptions,
    refreshPaymentTypes,
  } = useCashAdvanceDetailsLookups(values);
  const bankStore = useBankMasterfileStore();
  const canAddPaymentType = usePaymentTypeStore((state) => state.permissions.canCreate);
  const banks = bankStore.banks;
  const paymentType = paymentTypeOptions.find((option) => option.value === values.paymentMethod)?.label;
  const showBankFields = paymentType === "Check" || paymentType === "Debit Memo" || paymentType === "Bank Transfer";
  const isBankTransfer = paymentType === "Bank Transfer";
  const bankOptions = useMemo<AppAdvancedDropdownOption[]>(() => banks
    .filter((bank) => bank.status === "Active" || bank.id === values.fromBankId)
    .map((bank) => ({ value: bank.id, name: bank.bankName, label: bank.accountNumber })),
    [banks, values.fromBankId]);

  useEffect(() => {
    if (isReadonly) return;
    const selectedEmployee = values.items[0];
    if (!selectedEmployee?.partyCode || (!selectedEmployee.disbursementTypeId && values.disbursementTypeId)) return;
    const selectedParty = partyOptions.find((option) => option.partyCode === selectedEmployee.partyCode);
    const matchingType = accountOptions.find(
      (option) => option.disbursementTypeId === (selectedEmployee.disbursementTypeId || selectedParty?.employeeAdvanceDisbursementTypeId),
    );
    if (!matchingType) return;
    if (values.disbursementTypeId !== matchingType.disbursementTypeId) onUpdateField("disbursementTypeId", String(matchingType.disbursementTypeId));
    if (values.accountCode !== matchingType.accountCode) onUpdateField("accountCode", String(matchingType.accountCode));
    if (values.accountTitle !== matchingType.disbursementTypeName) onUpdateField("accountTitle", String(matchingType.disbursementTypeName));
  }, [accountOptions, isReadonly, onUpdateField, partyOptions, values.accountCode, values.accountTitle, values.disbursementTypeId, values.items]);

  return (
    <div className="grid gap-2.5 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-compact-fields transaction-square-compact-fields">
        <div>
          <div className="grid min-w-0 gap-2.5">
            <TransactionField compact label="Party Name" error={errors.partyName} isRequired>
              <AppLookupDropdown
                value={values.partyCode}
                options={partyOptions}
                readOnly={isReadonly}
                placeholder="Select Party Name"
                searchPlaceholder="Search Party Name"
                emptyMessage={isPartyLookupLoading ? "Loading Party options..." : "No Party options found."}
                addAction={!isReadonly ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
                onChange={(code, name) => {
                  const selectedParty = partyOptions.find((option) => option.value === code);
                  onUpdateField("partyCode", String(selectedParty?.partyCode ?? code));
                  onUpdateField("partyName", String(selectedParty?.partyName ?? name));

                }}
              />
            </TransactionField>

            <TransactionField compact label="Project Name">
              <AppLookupDropdown
                value={values.projectName}
                options={projectOptions}
                readOnly={isReadonly}
                placeholder="Select Project Name"
                searchPlaceholder="Search Project Name"
                addAction={!isReadonly ? { label: "Add Project Name", onClick: onOpenProjectDrawer } : undefined}
                onChange={(projectName) => {
                  const project = projectOptions.find((option) => option.value === projectName);
                  onUpdateField("projectName", projectName);
                  onUpdateField("projectCode", project?.label === projectName ? "" : String(project?.label ?? ""));
                }}
              />
            </TransactionField>
            <TransactionField compact label="Payment Method">
              <AppLookupDropdown
                value={values.paymentMethod}
                options={paymentTypeOptions}
                readOnly={isReadonly}
                placeholder="Select Payment Method (optional)"
                searchPlaceholder="Search Payment Method"
                emptyMessage={isPaymentTypeLookupLoading ? "Loading Payment Method options..." : "No Payment Method options found."}
                addAction={!isReadonly && canAddPaymentType ? { label: "Add Payment Method", onClick: onOpenPaymentTypeDrawer } : undefined}
                onOpen={refreshPaymentTypes}
                onChange={(value) => {
                  onUpdateField("paymentMethod", value);
                  onUpdateField("fromBankId", "");
                  onUpdateField("fromAccountNo", "");
                  onUpdateField("toBank", "");
                  onUpdateField("toAccountNo", "");
                }}
              />
            </TransactionField>
          </div>
          {isRemarksVisible ? <div className="mt-3">
            <TransactionField compact controlId="cash-advance-remarks" label="Remarks" error={errors.remarks}>
              <AppLimitedTextarea
                id="cash-advance-remarks"
                name="remarks"
                maxLength={500}
                showCounter
                counterMode="remaining"
                counterPosition="below"
                value={values.remarks}
                readOnly={isReadonly}
                onChange={(event) => onUpdateField("remarks", event.target.value)}
                className={`${TransactionFieldClassName} min-h-24 max-w-full resize-y py-3`}
              />
            </TransactionField>
          </div> : null}
        </div>
      </TransactionSection>

      <TransactionSection collapsible number={2} title="Transaction Information" className="transaction-compact-fields transaction-square-compact-fields @container min-w-0">
        <div className="grid min-w-0 content-start gap-2.5 [&>div]:grid-cols-1 @min-[700px]:grid-cols-2 @min-[700px]:[&>div]:grid-cols-[7.5rem_minmax(0,1fr)]">
          <TransactionTextField compact
            value={values.transNo}
            isReadonly
            isRequired
            label="CA No."
            error={errors.transNo}
            onValueChange={(value) => onUpdateField("transNo", value)}
            placeholder="Auto Generated CA Transaction Number"
          />

          <TransactionDateField compact
            value={values.documentDate}
            isReadonly={isReadonly}
            isRequired
            label="CA Date"
            error={errors.documentDate}
            onValueChange={(value) => onUpdateField("documentDate", value)}
          />

          <TransactionField compact controlId="ca-currency" label="Currency" isRequired>
            <AppAdvancedDropdown
              id="ca-currency"
              className="w-full min-w-0"
              value={values.currency}
              readOnly={isReadonly}
              isClearable={false}
              menuMinWidth={320}
              options={currencyOptions}
              placeholder="Currency"
              searchPlaceholder="Search Currency"
              onChange={(value) => onUpdateCurrency(String(value))}
            />
          </TransactionField>
          <TransactionField compact controlId="ca-exchange-rate" label="Exchange Rate" error={errors.exchangeRate}>
            <input
              id="ca-exchange-rate"
              type="text"
              inputMode="decimal"
              value={values.exchangeRate}
              readOnly={isReadonly}
              disabled={isExchangeRateLoading && !isReadonly}
              onChange={(event) => onUpdateField("exchangeRate", formatExchangeRateInput(event.target.value))}
              className={`${TransactionFieldClassName} text-right tabular-nums${isReadonly || isExchangeRateLoading ? " transaction-readonly-placeholder" : ""}`}
              placeholder="0.00"
            />
          </TransactionField>
          {showBankFields ? <>
            <TransactionField compact label="Bank">
              <AppLookupDropdown value={values.fromBankId} options={bankOptions} readOnly={isReadonly}
                placeholder="Select Bank (optional)" searchPlaceholder="Search Bank or Account No."
                addAction={!isReadonly && bankStore.permissions.canCreate
                  ? { label: "Add Bank", onClick: onOpenBankDrawer }
                  : undefined}
                onChange={(value) => {
                  const bank = banks.find((item) => item.id === value);
                  onUpdateField("fromBankId", bank?.id ?? "");
                  onUpdateField("fromAccountNo", bank?.accountNumber ?? "");
                }} />
            </TransactionField>
            <TransactionField compact label="Account No.">
              <input value={values.fromAccountNo} readOnly className={TransactionReadOnlyFieldClassName} placeholder="Optional" />
            </TransactionField>
          </> : null}
          {isBankTransfer ? <>
            <TransactionField compact label="To Bank">
              <input value={values.toBank} readOnly={isReadonly} className={TransactionFieldClassName} placeholder="Enter To Bank (optional)"
                onChange={(event) => onUpdateField("toBank", event.target.value)} />
            </TransactionField>
            <TransactionField compact label="To Account No.">
              <input value={values.toAccountNo} readOnly={isReadonly} className={TransactionFieldClassName} placeholder="Enter To Account No. (optional)"
                onChange={(event) => onUpdateField("toAccountNo", event.target.value)} />
            </TransactionField>
          </> : null}
          <TransactionDateField compact
            value={values.liquidationDueDate ?? ""}
            isReadonly={isReadonly}
            label="Due Date"
            onValueChange={(value) => onUpdateField("liquidationDueDate", value)}
          />
          <TransactionField compact controlId="ca-date-needed" label="Date Needed">
            <input id="ca-date-needed" value={dateNeededAt ? new Date(dateNeededAt).toLocaleString() : ""} readOnly className={TransactionReadOnlyFieldClassName} />
          </TransactionField>
          <TransactionField compact controlId="ca-status" label="Status">
            <input id="ca-status" value={isReadonly ? statusLabel || values.status : values.status} readOnly className={TransactionReadOnlyFieldClassName} />
          </TransactionField>
        </div>
      </TransactionSection>
    </div>
  );
}
