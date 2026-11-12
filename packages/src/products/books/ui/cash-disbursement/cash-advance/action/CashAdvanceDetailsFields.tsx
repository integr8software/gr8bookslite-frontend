import { useEffect, useMemo, useRef, useState } from "react";
import { calculateCashAdvanceLiquidationDueDate } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  fetchCashAdvanceTypes,
  fetchModuleSettings,
  type CashAdvanceSettings,
  type CashAdvanceType,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { useCashAdvanceDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceDetailsLookups";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import type {
  CashAdvanceFormErrors,
  CashAdvanceFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea, AppLimitedTextareaDefaultPlaceholder } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionReadOnlyFieldClassName,
  TransactionDateField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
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
  onSyncAccountFromDisbursementType,
  onUpdateField,
  onSelectRequestor,
  onUpdateAutomaticDueDate,
  onUpdateActualEventDate,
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
  onSyncAccountFromDisbursementType: (disbursementTypeId: string, accountCode: string, accountTitle: string) => void;
  projectOptions: AppAdvancedDropdownOption[];
  values: CashAdvanceFormValues;
  onUpdateField: <Key extends keyof CashAdvanceFormValues>(key: Key, value: CashAdvanceFormValues[Key]) => void;
  onSelectRequestor: (party: {
    partyName: string;
    partyCode?: string;
    defaultPaymentTypeId?: string;
    defaultPaymentTypeName?: string;
    defaultBankAccountId?: string;
    defaultBank?: string;
    defaultBankAccountNo?: string;
  }) => void;
  onUpdateAutomaticDueDate: (dueDate: string) => void;
  onUpdateActualEventDate?: (date: string) => Promise<void>;
}) {
  const [dueSettings, setDueSettings] = useState<CashAdvanceSettings | null>(null);
  const [cashAdvanceTypes, setCashAdvanceTypes] = useState<CashAdvanceType[]>([]);
  const [actualEventDateDraft, setActualEventDateDraft] = useState(values.actualEventDate ?? "");
  useEffect(() => setActualEventDateDraft(values.actualEventDate ?? ""), [values.actualEventDate]);
  const lastAutomaticDueDate = useRef("");
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const isRemarksVisible = useModuleFieldVisibility(["Remarks"]);
  useEffect(() => {
    let mounted = true;
    fetchModuleSettings(activeBranchId)
      .then((data) => {
        if (mounted) setDueSettings(data.cashAdvance);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [activeBranchId]);
  useEffect(() => {
    let mounted = true;
    fetchCashAdvanceTypes()
      .then((rows) => {
        if (mounted) setCashAdvanceTypes(rows);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);
  const latestDateNeededAt =
    values.documentDate && dueSettings
      ? new Date(
          new Date(`${values.documentDate}T00:00:00Z`).getTime() +
            dueSettings.dueOffset * (dueSettings.dueOffsetUnit === "DAYS" ? 24 : 1) * 3600000,
        ).toISOString()
      : "";
  const dateNeededAt = values.dateNeededAt || latestDateNeededAt;
  const dateNeeded = dateNeededAt ? new Date(dateNeededAt) : null;
  const dateNeededDisplay =
    dateNeeded && !Number.isNaN(dateNeeded.getTime())
      ? `${formatTransactionDisplayDate(dateNeeded)}, ${new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).format(dateNeeded)}`
      : "";
  const { accountOptions, isPartyLookupLoading, isPaymentTypeLookupLoading, partyOptions, paymentTypeOptions, refreshPaymentTypes } =
    useCashAdvanceDetailsLookups(values);
  const requestorOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = [
      ...new Map(
        partyOptions.map((party) => [
          party.partyName,
          {
            value: String(party.partyName),
            name: String(party.partyName),
            label: String(party.partyCode ?? ""),
          },
        ]),
      ).values(),
    ].filter((option) => option.value);
    if (values.partyName && !options.some((option) => option.value === values.partyName)) {
      options.unshift({ value: values.partyName, name: values.partyName, label: "" });
    }
    return options;
  }, [partyOptions, values.partyName]);
  const termDropdown = useTermDropdownOptions();
  const selectedCashAdvanceType = cashAdvanceTypes.find((item) => item.id === values.cashAdvanceTypeId);
  const effectiveDueDateBasis = dueSettings?.defaultDueDateBasis ?? "CASH_RELEASE";
  const liquidationTermId = values.liquidationTermId ?? "";
  const selectedTerm = termDropdown.terms.find((term) => term.id === liquidationTermId);
  const liquidationTermName = selectedTerm?.name ?? values.liquidationTermName ?? "";
  const liquidationTermPeriod = selectedTerm ? Number(selectedTerm.period) : 0;
  const liquidationTermDatemode = selectedTerm?.datemode.toUpperCase() ?? "";
  const hasLiquidationTerm = Boolean(liquidationTermId);
  const liquidationTermOptions =
    liquidationTermId && !termDropdown.options.some((option) => option.value === liquidationTermId)
      ? [{ value: liquidationTermId, name: liquidationTermName }, ...termDropdown.options]
      : termDropdown.options;
  const basisDate = effectiveDueDateBasis === "CASH_RELEASE" ? values.documentDate : values.expectedEventDate;
  const automaticDueDate =
    (basisDate || values.documentDate) && (!hasLiquidationTerm || liquidationTermDatemode)
      ? calculateCashAdvanceLiquidationDueDate(
          basisDate || values.documentDate,
          hasLiquidationTerm
            ? liquidationTermPeriod
            : selectedCashAdvanceType?.term != null
              ? selectedCashAdvanceType.termUnit === "HOURS"
                ? selectedCashAdvanceType.term / 24
                : selectedCashAdvanceType.term
              : (dueSettings?.defaultLiquidationDueDays ?? 7),
          hasLiquidationTerm
            ? liquidationTermDatemode
            : selectedCashAdvanceType?.termUnit === "MONTH" || selectedCashAdvanceType?.termUnit === "YEAR"
              ? selectedCashAdvanceType.termUnit
              : "DAY",
        )
      : "";

  useEffect(() => {
    if (isReadonly || !automaticDueDate) return;
    if (hasLiquidationTerm || !values.liquidationDueDate || values.liquidationDueDate === lastAutomaticDueDate.current) {
      if (values.liquidationDueDate !== automaticDueDate) onUpdateAutomaticDueDate(automaticDueDate);
      lastAutomaticDueDate.current = automaticDueDate;
    }
  }, [automaticDueDate, hasLiquidationTerm, isReadonly, onUpdateAutomaticDueDate, values.liquidationDueDate]);
  const bankStore = useBankMasterfileStore();
  const canAddPaymentType = usePaymentTypeStore((state) => state.permissions.canCreate);
  const banks = bankStore.banks;
  const paymentType = paymentTypeOptions.find((option) => option.value === values.paymentMethod)?.label;
  const showBankFields = paymentType === "Check" || paymentType === "Debit Memo" || paymentType === "Bank Transfer";
  const isBankTransfer = paymentType === "Bank Transfer";
  const bankOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      banks
        .filter((bank) => bank.status === "Active" || bank.id === values.fromBankId)
        .map((bank) => ({ value: bank.id, name: bank.bankName, label: bank.accountNumber })),
    [banks, values.fromBankId],
  );

  useEffect(() => {
    if (isReadonly) return;
    const selectedEmployee = values.items[0];
    if (!selectedEmployee?.partyCode || (!selectedEmployee.disbursementTypeId && values.disbursementTypeId)) return;
    const selectedParty = partyOptions.find((option) => option.partyCode === selectedEmployee.partyCode);
    const matchingType = accountOptions.find(
      (option) => option.disbursementTypeId === (selectedEmployee.disbursementTypeId || selectedParty?.employeeAdvanceDisbursementTypeId),
    );
    if (!matchingType) return;
    if (
      values.disbursementTypeId !== matchingType.disbursementTypeId ||
      values.accountCode !== matchingType.accountCode ||
      values.accountTitle !== matchingType.disbursementTypeName
    ) {
      onSyncAccountFromDisbursementType(
        String(matchingType.disbursementTypeId),
        String(matchingType.accountCode),
        String(matchingType.disbursementTypeName),
      );
    }
  }, [
    accountOptions,
    isReadonly,
    onSyncAccountFromDisbursementType,
    partyOptions,
    values.accountCode,
    values.accountTitle,
    values.disbursementTypeId,
    values.items,
  ]);

  return (
    <div className="grid gap-2.5 xl:grid-cols-2">
      <TransactionSection
        collapsible
        number={1}
        title="General Information"
        className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields"
      >
        <div>
          <div className="grid min-w-0 gap-2.5">
            <TransactionField compact label="Cash Advance Type" isRequired error={errors.cashAdvanceTypeId}>
              <select
                value={values.cashAdvanceTypeId ?? ""}
                disabled={isReadonly}
                className={TransactionFieldClassName}
                onChange={(event) => onUpdateField("cashAdvanceTypeId", event.target.value)}
              >
                <option value="">Select Cash Advance Type</option>
                {cashAdvanceTypes
                  .filter((item) => item.status === "ACTIVE" || item.id === values.cashAdvanceTypeId)
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                      {item.status === "INACTIVE" ? " (Inactive)" : ""}
                    </option>
                  ))}
              </select>
            </TransactionField>
            {selectedCashAdvanceType && effectiveDueDateBasis !== "CASH_RELEASE" && (
              <TransactionDateField
                compact
                label={effectiveDueDateBasis === "ACTUAL_ARRIVAL" ? "Expected Arrival Date" : "Expected Completion Date"}
                value={values.expectedEventDate ?? ""}
                isReadonly={isReadonly}
                onValueChange={(value) => onUpdateField("expectedEventDate", value)}
              />
            )}
            <TransactionField compact label="Requestor Name" error={errors.partyName} isRequired>
              <AppAdvancedDropdown
                value={values.partyName}
                options={requestorOptions}
                readOnly={isReadonly}
                placeholder={isReadonly ? "" : "Select Requestor Name"}
                searchPlaceholder="Search Requestor Name"
                emptyMessage={isPartyLookupLoading ? "Loading Requestor Name options..." : "No Requestor Name options found."}
                addAction={!isReadonly ? { label: "Add Requestor Name", onClick: onOpenPartyDrawer } : undefined}
                onChange={(value) => {
                  if (!value) onSelectRequestor({ partyName: "" });
                }}
                onSelectOption={(option) => {
                  const party = partyOptions.find((item) => item.partyName === option.value);
                  if (party)
                    onSelectRequestor({
                      partyName: String(party.partyName),
                      partyCode: String(party.partyCode ?? ""),
                      defaultPaymentTypeId: String(party.defaultPaymentTypeId ?? ""),
                      defaultPaymentTypeName: String(party.defaultPaymentTypeName ?? ""),
                      defaultBankAccountId: String(party.defaultBankAccountId ?? ""),
                      defaultBank: String(party.defaultBank ?? ""),
                      defaultBankAccountNo: String(party.defaultBankAccountNo ?? ""),
                    });
                  else onUpdateField("partyName", String(option.value));
                }}
              />
            </TransactionField>

            <TransactionField compact label="Project Name">
              <AppLookupDropdown
                value={values.projectName}
                options={projectOptions}
                readOnly={isReadonly}
                placeholder={isReadonly ? "" : "Select Project Name"}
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
                placeholder={isReadonly ? "" : "Select Payment Method (optional)"}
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
          {isRemarksVisible ? (
            <div className="mt-3">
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
                  placeholder={isReadonly ? "" : AppLimitedTextareaDefaultPlaceholder}
                  onChange={(event) => onUpdateField("remarks", event.target.value)}
                  className={`${TransactionFieldClassName} min-h-24 max-w-full resize-y py-3`}
                />
              </TransactionField>
            </div>
          ) : null}
        </div>
      </TransactionSection>

      <TransactionSection
        collapsible
        number={2}
        title="Transaction Information"
        className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields"
      >
        <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
          <TransactionTextField
            compact
            value={values.transNo}
            isReadonly
            isRequired
            label="CA No."
            error={errors.transNo}
            onValueChange={(value) => onUpdateField("transNo", value)}
          />

          <TransactionDateField
            compact
            value={values.documentDate}
            isReadonly={isReadonly}
            isRequired
            label="CA Date"
            error={errors.documentDate}
            onValueChange={(value) => onUpdateField("documentDate", value)}
          />
          {isReadonly && onUpdateActualEventDate && selectedCashAdvanceType && effectiveDueDateBasis !== "CASH_RELEASE" && (
            <div className="flex items-end gap-2">
              <label className="grid flex-1 gap-1 text-sm">
                Actual {effectiveDueDateBasis === "ACTUAL_ARRIVAL" ? "Arrival" : "Completion"} Date
                <input
                  type="date"
                  className={TransactionFieldClassName}
                  value={actualEventDateDraft}
                  onChange={(event) => setActualEventDateDraft(event.target.value)}
                />
              </label>
              <button
                type="button"
                disabled={!actualEventDateDraft || actualEventDateDraft === values.actualEventDate}
                className="rounded border px-3 py-2 text-sm disabled:opacity-50"
                onClick={() => void onUpdateActualEventDate(actualEventDateDraft)}
              >
                Save
              </button>
            </div>
          )}

          <TransactionField compact controlId="ca-currency" label="Currency" isRequired>
            <AppAdvancedDropdown
              id="ca-currency"
              className="w-full min-w-0"
              value={values.currency}
              readOnly={isReadonly}
              isClearable={false}
              menuMinWidth={320}
              options={currencyOptions}
              placeholder={isReadonly ? "" : "Currency"}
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
              placeholder={isReadonly ? "" : "0.00"}
            />
          </TransactionField>
          {showBankFields ? (
            <>
              <TransactionField compact label="Bank">
                <AppLookupDropdown
                  value={values.fromBankId}
                  options={bankOptions}
                  readOnly={isReadonly}
                  placeholder={isReadonly ? "" : "Select Bank (optional)"}
                  searchPlaceholder="Search Bank or Account No."
                  addAction={!isReadonly && bankStore.permissions.canCreate ? { label: "Add Bank", onClick: onOpenBankDrawer } : undefined}
                  onChange={(value) => {
                    const bank = banks.find((item) => item.id === value);
                    onUpdateField("fromBankId", bank?.id ?? "");
                    onUpdateField("fromAccountNo", bank?.accountNumber ?? "");
                  }}
                />
              </TransactionField>
              <TransactionField compact label="Account No.">
                <input value={values.fromAccountNo} readOnly className={TransactionReadOnlyFieldClassName} />
              </TransactionField>
            </>
          ) : null}
          {isBankTransfer ? (
            <>
              <TransactionField compact label="To Bank">
                <input
                  value={values.toBank}
                  readOnly={isReadonly}
                  className={TransactionFieldClassName}
                  placeholder={isReadonly ? "" : "Enter To Bank (optional)"}
                  onChange={(event) => onUpdateField("toBank", event.target.value)}
                />
              </TransactionField>
              <TransactionField compact label="To Account No.">
                <input
                  value={values.toAccountNo}
                  readOnly={isReadonly}
                  className={TransactionFieldClassName}
                  placeholder={isReadonly ? "" : "Enter To Account No. (optional)"}
                  onChange={(event) => onUpdateField("toAccountNo", event.target.value)}
                />
              </TransactionField>
            </>
          ) : null}
          <TransactionField compact label="Liquidation Term">
            {isReadonly || !dueSettings?.allowLiquidationTermOverride || selectedCashAdvanceType ? (
              <input
                value={
                  selectedCashAdvanceType
                    ? (selectedCashAdvanceType.liquidationTermName ??
                      `${selectedCashAdvanceType.term ?? dueSettings?.defaultLiquidationDueDays ?? 7} ${selectedCashAdvanceType.termUnit ?? "DAYS"}`)
                    : isReadonly
                      ? (values.liquidationTermName ?? "")
                      : "Default"
                }
                readOnly
                className={TransactionReadOnlyFieldClassName}
                placeholder="Default Liquidation Term"
              />
            ) : (
              <AppAdvancedDropdown
                value={liquidationTermId}
                options={liquidationTermOptions}
                className="w-full min-w-0"
                placeholder="Select Liquidation Term"
                searchPlaceholder="Search Liquidation Term"
                emptyMessage="No Active Terms Found."
                onChange={(value) => {
                  const termId = String(value ?? "");
                  const term = termDropdown.terms.find((item) => item.id === termId);
                  const nextDueDate = values.documentDate
                    ? calculateCashAdvanceLiquidationDueDate(
                        values.documentDate,
                        term ? Number(term.period) : dueSettings.defaultLiquidationDueDays,
                        term?.datemode.toUpperCase() ?? "DAY",
                      )
                    : "";
                  lastAutomaticDueDate.current = nextDueDate;
                  onUpdateField("liquidationTermId", termId);
                  onUpdateField("liquidationTermName", term?.name ?? "");
                  onUpdateField("liquidationDueDate", nextDueDate);
                }}
              />
            )}
          </TransactionField>
          <TransactionDateField
            compact
            value={values.liquidationDueDate ?? ""}
            isReadonly={isReadonly || hasLiquidationTerm}
            label="Due Date"
            onValueChange={(value) => onUpdateField("liquidationDueDate", value)}
          />
          <TransactionField compact controlId="ca-date-needed" label="Date Needed">
            {isReadonly ? (
              <input id="ca-date-needed" value={dateNeededDisplay} readOnly className={TransactionReadOnlyFieldClassName} />
            ) : (
              <input
                id="ca-date-needed"
                type="datetime-local"
                value={
                  dateNeeded
                    ? `${dateNeeded.getFullYear()}-${String(dateNeeded.getMonth() + 1).padStart(2, "0")}-${String(dateNeeded.getDate()).padStart(2, "0")}T${String(dateNeeded.getHours()).padStart(2, "0")}:${String(dateNeeded.getMinutes()).padStart(2, "0")}`
                    : ""
                }
                min={values.documentDate ? `${values.documentDate}T00:00` : undefined}
                max={latestDateNeededAt ? new Date(latestDateNeededAt).toLocaleString("sv-SE").replace(" ", "T").slice(0, 16) : undefined}
                onChange={(event) => onUpdateField("dateNeededAt", event.target.value ? new Date(event.target.value).toISOString() : "")}
                className={TransactionFieldClassName}
              />
            )}
          </TransactionField>
          <TransactionField compact controlId="ca-status" label="Status">
            <input
              id="ca-status"
              value={isReadonly ? statusLabel || values.status : values.status}
              readOnly
              className={TransactionReadOnlyFieldClassName}
            />
          </TransactionField>
        </div>
      </TransactionSection>
    </div>
  );
}
