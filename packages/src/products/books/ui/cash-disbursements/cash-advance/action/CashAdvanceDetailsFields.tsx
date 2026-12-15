import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CalendarClock } from "lucide-react";
import {
  calculateCashAdvanceLiquidationDueDate,
  describeCashAdvanceTypeDue,
  formatCashAdvanceDueAt,
  toArrivalInputValue,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { fetchModuleSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { fetchCashAdvanceTypes, type CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-setup/cash-advance-types/CashAdvanceTypeApi";
import { useCashAdvanceMaintenanceAccess } from "@gr8books/frontend/products/books/hooks/financial-setup/useCashAdvanceMaintenanceAccess";
import { useCashAdvanceDetailsLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceDetailsLookups";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/useTermDropdownOptions";
import type {
  CashAdvanceFormErrors,
  CashAdvanceFormValues,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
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
import { CashAdvanceTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/cash-advance-types/CashAdvanceTypeDrawer";
import { formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentType";
import { useModuleFieldVisibility } from "@gr8books/frontend/shared/hooks/field-management/useCurrentModuleFieldManagement";
import { CashAdvanceTypeResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { DisbursementAccountNumberMaxLength } from "@gr8books/frontend/shared/constants/accounts/AccountNumberLimits";

const DefaultTermUnit = "DAY";
const EmptyCashAdvanceTypes: CashAdvanceType[] = [];
const HourTermUnit = "HOUR";

export function CashAdvanceDetailsFields({
  currencyOptions,
  errors = {},
  isExchangeRateLoading,
  isReadonly,
  isTransactionNumberReadonly,
  statusLabel,
  onOpenPartyDrawer,
  onOpenBankDrawer,
  onOpenPaymentTypeDrawer,
  onOpenProjectDrawer,
  canAddProjectName = false,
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
  isTransactionNumberReadonly: boolean;
  statusLabel?: string;
  onOpenPartyDrawer: () => void;
  onOpenBankDrawer: () => void;
  onOpenPaymentTypeDrawer: () => void;
  onOpenProjectDrawer: () => void;
  /** Project Maintenance create permission; gates the dropdown's Add action like DV/CV. */
  canAddProjectName?: boolean;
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
  const queryClient = useQueryClient();
  const [isTypeDialogOpen, setIsTypeDialogOpen] = useState(false);
  const dateNeededPickerRef = useRef<HTMLInputElement>(null);
  const typeMaintenanceAccess = useCashAdvanceMaintenanceAccess();
  const [actualEventDateDraft, setActualEventDateDraft] = useState(toArrivalInputValue(values.actualEventAt));
  useEffect(() => setActualEventDateDraft(toArrivalInputValue(values.actualEventAt)), [values.actualEventAt]);
  const lastAutomaticDueDate = useRef("");
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const isRemarksVisible = useModuleFieldVisibility(["Remarks"]);
  // Cached under the Module Settings key so saving Cash Advance settings refreshes these effective values.
  const settingsQuery = useQuery({
    queryKey: ModuleSettingsQueryKeys.settings(activeCompanyId, activeBranchId),
    queryFn: () => fetchModuleSettings(activeBranchId),
  });
  const dueSettings = settingsQuery.data?.cashAdvance ?? null;
  const cashAdvanceTypesQuery = useQuery({ queryKey: CashAdvanceQueryKeys.types(), queryFn: fetchCashAdvanceTypes });
  const cashAdvanceTypes = cashAdvanceTypesQuery.data ?? EmptyCashAdvanceTypes;
  const cashAdvanceTypeEmptyMessage = cashAdvanceTypesQuery.isPending
    ? "Loading Cash Advance Types..."
    : cashAdvanceTypesQuery.error
      ? "Could not load Cash Advance Types."
      : "No active Cash Advance Types found.";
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
      ? formatCashAdvanceDueAt(dateNeeded)
      : "";
  const dateNeededPlaceholder = settingsQuery.isPending ? "Loading settings..." : undefined;
  const dateNeededLocalValue = dateNeeded && !Number.isNaN(dateNeeded.getTime()) ? toLocalDateTimeInputValue(dateNeeded) : "";
  const latestDateNeeded = latestDateNeededAt ? new Date(latestDateNeededAt) : null;
  function updateDateNeeded(value: string) {
    if (!value) return onUpdateField("dateNeededAt", "");
    const next = new Date(value);
    if (Number.isNaN(next.getTime())) return;
    const earliest = values.documentDate ? new Date(`${values.documentDate}T00:00`) : null;
    const bounded = earliest && next < earliest ? earliest : latestDateNeeded && next > latestDateNeeded ? latestDateNeeded : next;
    onUpdateField("dateNeededAt", bounded.toISOString());
  }
  const { isPartyLookupLoading, isPaymentTypeLookupLoading, partyOptions, paymentTypeOptions, refreshPaymentTypes } =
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
    if (values.requestorName && !options.some((option) => option.value === values.requestorName)) {
      options.unshift({ value: values.requestorName, name: values.requestorName, label: values.requestorCode });
    }
    return options;
  }, [partyOptions, values.requestorCode, values.requestorName]);
  const termDropdown = useTermDropdownOptions({ includeHours: true });
  const selectedCashAdvanceType = cashAdvanceTypes.find((item) => item.id === values.cashAdvanceTypeId);
  const cashAdvanceTypeOptions = cashAdvanceTypes
    .filter((item) => item.status === CashAdvanceTypeResponseDtoStatus.ACTIVE || item.id === values.cashAdvanceTypeId)
    .map((item) => ({ value: item.id, name: item.name, label: item.status === CashAdvanceTypeResponseDtoStatus.INACTIVE ? "Inactive" : !item.advanceAccountId ? "Advance Account required" : undefined }));
  const hasNoActiveCashAdvanceTypes = cashAdvanceTypesQuery.isSuccess && cashAdvanceTypeOptions.length === 0;
  // Saved records keep their snapshotted basis; new ones follow the selected type, then Module Settings.
  const effectiveDueDateBasis =
    (isReadonly ? values.dueDateBasis : "") || selectedCashAdvanceType?.dueDateBasis || dueSettings?.defaultDueDateBasis || "CASH_RELEASE";
  useEffect(() => {
    if (!isReadonly && values.dueDateBasis !== effectiveDueDateBasis) onUpdateField("dueDateBasis", effectiveDueDateBasis);
  }, [isReadonly, values.dueDateBasis, effectiveDueDateBasis, onUpdateField]);
  const typeDue = selectedCashAdvanceType
    ? describeCashAdvanceTypeDue({
        basis: effectiveDueDateBasis,
        expectedEventDate: values.expectedEventAt || values.expectedEventDate,
        savedDueAt: isReadonly ? values.liquidationDueAt : undefined,
        term: selectedCashAdvanceType.term ?? dueSettings?.defaultLiquidationHours ?? 48,
        termUnit: selectedCashAdvanceType.term != null ? (selectedCashAdvanceType.termUnit ?? DefaultTermUnit) : HourTermUnit,
      })
    : null;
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
  const automaticDueDate = typeDue
    ? typeDue.dueDate
    : (basisDate || values.documentDate) && (!hasLiquidationTerm || liquidationTermDatemode)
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
              : DefaultTermUnit,
        )
      : "";

  useEffect(() => {
    if (isReadonly) return;
    // A type-driven due date is computed by the backend; mirror it (including "not yet known") without user edits.
    if (typeDue) {
      if ((values.liquidationDueDate ?? "") !== automaticDueDate) onUpdateAutomaticDueDate(automaticDueDate);
      return;
    }
    if (!automaticDueDate) return;
    if (hasLiquidationTerm || !values.liquidationDueDate || values.liquidationDueDate === lastAutomaticDueDate.current) {
      if (values.liquidationDueDate !== automaticDueDate) onUpdateAutomaticDueDate(automaticDueDate);
      lastAutomaticDueDate.current = automaticDueDate;
    }
  }, [automaticDueDate, hasLiquidationTerm, isReadonly, onUpdateAutomaticDueDate, typeDue, values.liquidationDueDate]);
  const bankStore = useBankAccountsStore();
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
    if (isReadonly || (values.cashAdvanceTypeId && !selectedCashAdvanceType)) return;
    // The Cash Advance Type maps straight to its account; Cash Advances carry no Disbursement Type.
    const id = "";
    const code = selectedCashAdvanceType?.advanceAccountCode ?? "";
    const title = selectedCashAdvanceType?.advanceAccountTitle ?? "";
    if (values.disbursementTypeId !== id || values.accountCode !== code || values.accountTitle !== title) onSyncAccountFromDisbursementType(id, code, title);
  }, [isReadonly, selectedCashAdvanceType, values.cashAdvanceTypeId, values.disbursementTypeId, values.accountCode, values.accountTitle, onSyncAccountFromDisbursementType]);

  return (
    <div className="grid gap-2.5 xl:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)]">
      <TransactionSection
        collapsible
        number={1}
        title="General Information"
        className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields"
      >
        <div>
          <div className="grid min-w-0 gap-2.5">
            <TransactionField compact label="Requestor Name" error={errors.requestorName} isRequired>
              <AppAdvancedDropdown
                value={values.requestorName}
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
                  // CA Type default first, then the employee default. Take id and name from the same source:
                  // a Cash type default has no Payment Type id and must not pick up the employee's id.
                  const typeDefault = selectedCashAdvanceType?.defaultPaymentTypeName ? selectedCashAdvanceType : undefined;
                  if (party)
                    onSelectRequestor({
                      partyName: String(party.partyName),
                      partyCode: String(party.partyCode ?? ""),
                      defaultPaymentTypeId: String(typeDefault ? (typeDefault.defaultPaymentTypeId ?? "") : (party.defaultPaymentTypeId ?? "")),
                      defaultPaymentTypeName: String(typeDefault ? typeDefault.defaultPaymentTypeName : (party.defaultPaymentTypeName ?? "")),
                      defaultBankAccountId: String(party.defaultBankAccountId ?? ""),
                      defaultBank: String(party.defaultBank ?? ""),
                      defaultBankAccountNo: String(party.defaultBankAccountNo ?? ""),
                    });
                  else onUpdateField("requestorName", String(option.value));
                }}
              />
            </TransactionField>
            <TransactionField compact controlId="ca-cash-advance-type" label="Cash Advance Type" isRequired error={errors.cashAdvanceTypeId}>
              <div className="grid min-w-0 gap-1">
                <AppAdvancedDropdown
                  id="ca-cash-advance-type"
                  value={values.cashAdvanceTypeId ?? ""}
                  options={cashAdvanceTypeOptions}
                  readOnly={isReadonly}
                  className="w-full min-w-0"
                  placeholder="Select Cash Advance Type"
                  searchPlaceholder="Search Cash Advance Type"
                  emptyMessage={cashAdvanceTypeEmptyMessage}
                  addAction={!isReadonly && typeMaintenanceAccess.canCreate ? { label: "Add Cash Advance Type", onClick: () => setIsTypeDialogOpen(true) } : undefined}
                  onChange={(value) => {
                    const typeId = String(value ?? "");
                    onUpdateField("cashAdvanceTypeId", typeId);
                    // Default Payment Method: the Cash Advance Type default wins; otherwise keep the employee default already applied.
                    const nextType = cashAdvanceTypes.find((item) => item.id === typeId);
                    if (nextType?.defaultPaymentTypeName && nextType.defaultPaymentTypeName !== values.paymentMethod) {
                      // Same as a manual Payment Method change: bank details belong to the previous method.
                      onUpdateField("paymentMethod", nextType.defaultPaymentTypeName);
                      onUpdateField("fromBankId", "");
                      onUpdateField("fromAccountNo", "");
                      onUpdateField("toBank", "");
                      onUpdateField("toAccountNo", "");
                    }
                  }}
                />
                {hasNoActiveCashAdvanceTypes && !isReadonly && (
                  <p className="text-xs text-darknavy/60">
                    No active Cash Advance Types yet.{" "}
                    {typeMaintenanceAccess.canCreate ? "Use Add Cash Advance Type to create one." : "Ask an administrator to add one."}
                  </p>
                )}
              </div>
            </TransactionField>
            {effectiveDueDateBasis !== "CASH_RELEASE" && (
              effectiveDueDateBasis === "ACTUAL_ARRIVAL" ? (
                <TransactionField compact controlId="ca-expected-arrival" label="Expected Arrival Date & Time" isRequired error={errors.expectedEventAt}>
                  {isReadonly ? <input id="ca-expected-arrival" readOnly className={TransactionReadOnlyFieldClassName} value={values.expectedEventAt ? formatCashAdvanceDueAt(values.expectedEventAt) : values.expectedEventDate ? `${values.expectedEventDate} · Time unspecified` : ""} /> :
                    <input id="ca-expected-arrival" type="datetime-local" className={TransactionFieldClassName} value={toArrivalInputValue(values.expectedEventAt)} onChange={(event) => {
                      const local = event.target.value;
                      onUpdateField("expectedEventAt", local ? new Date(`${local}+08:00`).toISOString() : "");
                      onUpdateField("expectedEventDate", local.slice(0, 10));
                    }} />}
                </TransactionField>
              ) : <TransactionDateField compact label="Expected Completion Date" value={values.expectedEventDate ?? ""} isReadonly={isReadonly} onValueChange={(value) => onUpdateField("expectedEventDate", value)} />
            )}
            <TransactionField compact label="Project Name">
              <AppLookupDropdown
                value={values.projectName}
                options={projectOptions}
                readOnly={isReadonly}
                placeholder={isReadonly ? "" : "Select Project Name"}
                searchPlaceholder="Search Project Name"
                addAction={!isReadonly && canAddProjectName ? { label: "Add Project Name", onClick: onOpenProjectDrawer } : undefined}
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
        <div
          className="transaction-form-columns grid min-w-0 content-start gap-2.5"
          style={{ "--transaction-form-label-width": "9rem" } as CSSProperties}
        >
          <TransactionTextField
            compact
            value={values.transNo}
            isReadonly={isTransactionNumberReadonly}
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
          {isReadonly && effectiveDueDateBasis !== "CASH_RELEASE" && <TransactionField compact label={`Actual ${effectiveDueDateBasis === "ACTUAL_ARRIVAL" ? "Arrival" : "Completion"}`}>
            <input readOnly className={TransactionReadOnlyFieldClassName} value={values.actualEventAt ? formatCashAdvanceDueAt(values.actualEventAt) : values.actualEventDate ? `${values.actualEventDate} · Time unspecified` : "Not recorded"} />
          </TransactionField>}
          {isReadonly && onUpdateActualEventDate && effectiveDueDateBasis !== "CASH_RELEASE" && (
            <div className="col-span-full flex items-end gap-2">
              <label className="grid flex-1 gap-1 text-sm">
                Actual {effectiveDueDateBasis === "ACTUAL_ARRIVAL" ? "Arrival" : "Completion"} Date &amp; Time
                {/* Hour-based terms count from the exact arrival time. */}
                <input
                  type="datetime-local"
                  className={TransactionFieldClassName}
                  value={actualEventDateDraft}
                  onChange={(event) => setActualEventDateDraft(event.target.value)}
                />
              </label>
              <button
                type="button"
                disabled={!actualEventDateDraft || actualEventDateDraft === toArrivalInputValue(values.actualEventAt)}
                className="rounded border px-3 py-2 text-sm disabled:opacity-50"
                onClick={() => void onUpdateActualEventDate(new Date(`${actualEventDateDraft}+08:00`).toISOString())}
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
                  maxLength={DisbursementAccountNumberMaxLength}
                  onChange={(event) => onUpdateField("toAccountNo", event.target.value)}
                />
              </TransactionField>
            </>
          ) : null}
          <TransactionField compact label="Liquidation Term">
            {isReadonly || !dueSettings?.allowLiquidationTermOverride || selectedCashAdvanceType ? (
              <input
                value={
                  selectedCashAdvanceType?.liquidationTermName || (liquidationTermId ? liquidationTermName : "")
                }
                readOnly
                className={TransactionReadOnlyFieldClassName}
              />
            ) : (
              <AppAdvancedDropdown
                value={liquidationTermId}
                options={liquidationTermOptions}
                className="w-full min-w-0"
                placeholder=""
                searchPlaceholder="Search Liquidation Term"
                emptyMessage="No Active Terms Found."
                onChange={(value) => {
                  const termId = String(value ?? "");
                  const term = termDropdown.terms.find((item) => item.id === termId);
                  const nextDueDate = values.documentDate
                    ? calculateCashAdvanceLiquidationDueDate(
                        values.documentDate,
                        term ? Number(term.period) : dueSettings.defaultLiquidationDueDays,
                        term?.datemode.toUpperCase() ?? DefaultTermUnit,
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
          <TransactionField compact controlId="ca-status" label="Status">
            <input
              id="ca-status"
              value={isReadonly ? statusLabel || values.status : values.status}
              readOnly
              className={TransactionReadOnlyFieldClassName}
            />
          </TransactionField>
          <TransactionField compact controlId="ca-liquidation-due" label="Due Date">
            <input
              id="ca-liquidation-due"
              value={typeDue?.label ?? (
                values.liquidationDueAt
                  ? formatCashAdvanceDueAt(values.liquidationDueAt)
                  : values.liquidationDueDate
                    ? formatCashAdvanceDueAt(`${values.liquidationDueDate}T00:00:00.000Z`)
                    : ""
              )}
              title={typeDue?.hint}
              readOnly
              className={TransactionReadOnlyFieldClassName}
            />
          </TransactionField>
          <TransactionField compact controlId="ca-date-needed" label="Date Needed">
            {isReadonly ? (
              <input id="ca-date-needed" value={dateNeededDisplay} placeholder={dateNeededPlaceholder} readOnly className={TransactionReadOnlyFieldClassName} />
            ) : (
              <div className="relative min-w-0">
                <input
                  id="ca-date-needed"
                  value={dateNeededDisplay}
                  placeholder={dateNeededPlaceholder}
                  readOnly
                  aria-label="Date Needed"
                  onClick={() => dateNeededPickerRef.current?.showPicker?.()}
                  className={`${TransactionFieldClassName} cursor-pointer pr-10`}
                />
                <input
                  ref={dateNeededPickerRef}
                  type="datetime-local"
                  value={dateNeededLocalValue}
                  min={values.documentDate ? `${values.documentDate}T00:00` : undefined}
                  max={latestDateNeeded ? toLocalDateTimeInputValue(latestDateNeeded) : undefined}
                  onChange={(event) => updateDateNeeded(event.target.value)}
                  aria-label="Choose Date Needed"
                  tabIndex={-1}
                  className="pointer-events-none absolute right-3 top-1/2 h-px w-px -translate-y-1/2 opacity-0"
                />
                <button
                  type="button"
                  aria-label="Choose Date Needed"
                  onClick={() => {
                    const input = dateNeededPickerRef.current;
                    if (!input) return;
                    if (typeof input.showPicker === "function") input.showPicker();
                    else {
                      input.focus();
                      input.click();
                    }
                  }}
                  className="absolute inset-y-0 right-2 inline-flex items-center text-darknavy/55 hover:text-darknavy"
                >
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </TransactionField>
        </div>
      </TransactionSection>
      {isTypeDialogOpen && (
        <CashAdvanceTypeDrawer
          mode="add"
          onClose={() => setIsTypeDialogOpen(false)}
          onSaved={(type) => {
            queryClient.setQueryData<CashAdvanceType[]>(CashAdvanceQueryKeys.types(), (current = []) => [
              ...current.filter((item) => item.id !== type.id),
              type,
            ]);
            if (type.status === CashAdvanceTypeResponseDtoStatus.ACTIVE) onUpdateField("cashAdvanceTypeId", type.id);
            setIsTypeDialogOpen(false);
          }}
        />
      )}
    </div>
  );
}

function toLocalDateTimeInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hour}:${minute}`;
}
