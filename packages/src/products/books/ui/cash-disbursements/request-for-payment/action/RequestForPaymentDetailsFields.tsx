import { useMemo, useState } from "react";
import { CalendarClock } from "lucide-react";
import { BankAccountsStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { createProjectCodeLookupOptions } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/parties/usePartyLookup";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenterLookup";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/useTermDropdownOptions";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentType";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import type { RequestForPaymentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import {
  TransactionField,
  TransactionFieldClassName,
  TransactionDateField,
  TransactionDateTimeField,
  TransactionTextField,
} from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { PurchaseOrderPaymentScheduleModal } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/form/PurchaseOrderPaymentScheduleModal";
import { formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export function RequestForPaymentDetailsFields({
  onOpenBankDrawer,
  onOpenPartyDrawer,
  onOpenPaymentTypeDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  onOpenTermsDrawer,
  page,
}: {
  onOpenBankDrawer: () => void;
  onOpenPartyDrawer: () => void;
  onOpenPaymentTypeDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  onOpenTermsDrawer: () => void;
  page: RequestForPaymentActionPageState;
}) {
  const [isPaymentScheduleOpen, setIsPaymentScheduleOpen] = useState(false);
  const [partySearch, setPartySearch] = useState("");
  const [responsibilityCenterSearch, setResponsibilityCenterSearch] = useState("");
  const trimmedPartySearch = partySearch.trim();
  const trimmedResponsibilityCenterSearch = responsibilityCenterSearch.trim();
  const partyQuery = usePartyLookup(
    { detail: "complete", ...(trimmedPartySearch ? { search: trimmedPartySearch } : {}) },
    { staleTime: trimmedPartySearch ? 0 : undefined },
  );
  const responsibilityCenterQuery = useResponsibilityCenterLookup(
    trimmedResponsibilityCenterSearch ? { search: trimmedResponsibilityCenterSearch } : {},
    { staleTime: trimmedResponsibilityCenterSearch ? 0 : undefined },
  );
  const projectQuery = useProjectMaintenanceLookup();
  const termsQuery = useTermDropdownOptions();
  const paymentTypeStore = usePaymentTypeStore();
  const bankStore = useBankAccountsStore();
  const selectedBank = bankStore.banks.find((bank) =>
    bank.status === BankAccountsStatuses.Active && (bank.id === page.values.bankId ||
      (bank.accountNumber === page.values.bankAccountNo && bank.bankName === page.values.bankName)),
  );
  const bankOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options: AppAdvancedDropdownOption[] = bankStore.banks
      .filter((bank) => bank.status === BankAccountsStatuses.Active)
      .map((bank) => ({
        description: bank.accountTitle,
        label: bank.accountNumber,
        name: bank.branch ? `${bank.bankName} (${bank.branch})` : bank.bankName,
        value: bank.id,
      }));
    if (page.values.bankAccountNo && !options.some((bank) => bank.value === selectedBank?.id)) {
      options.unshift({
        label: page.values.bankAccountNo,
        name: page.values.bankName || page.values.bankAccountNo,
        value: page.values.bankId || page.values.bankAccountNo,
      });
    }
    return options;
  }, [bankStore.banks, page.values.bankId, page.values.bankAccountNo, page.values.bankName, selectedBank?.id]);
  // Requestor and Responsibility Center options come from the backend lookups. The saved
  // value is kept selectable even when the lookup does not return it (inactive or filtered).
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options: AppAdvancedDropdownOption[] = [...(partyQuery.data ?? [])];
    if (page.values.partyCode && !options.some((party) => party.value === page.values.partyCode || party.label === page.values.partyCode)) {
      options.unshift({
        label: page.values.partyCode,
        name: page.values.partyName || page.values.partyCode,
        value: page.values.partyCode,
      });
    }
    return options;
  }, [page.values.partyCode, page.values.partyName, partyQuery.data]);
  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options: AppAdvancedDropdownOption[] = [...(responsibilityCenterQuery.data ?? [])];
    const code = page.values.responsibilityCenterCode;
    if (code && !options.some((center) => center.value === code || center.label === code)) {
      options.unshift({ label: code, name: page.values.responsibilityCenter || code, value: code });
    }
    return options;
  }, [page.values.responsibilityCenter, page.values.responsibilityCenterCode, responsibilityCenterQuery.data]);
  const projectOptions = useMemo(
    () =>
      createProjectCodeLookupOptions({
        currentProjectCode: page.values.projectCode,
        currentProjectName: page.values.projectName,
        options: projectQuery.data ?? [],
      }),
    [page.values.projectCode, page.values.projectName, projectQuery.data],
  );
  const termOptions = useMemo(() => {
    const options = termsQuery.options.map((term) => ({ label: term.name, name: term.name, value: term.value }));
    if (page.values.termId && !options.some((term) => term.value === page.values.termId)) {
      options.unshift({
        label: page.values.termName || page.values.termId,
        name: page.values.termName || page.values.termId,
        value: page.values.termId,
      });
    }
    return options.sort((first, second) => first.name.localeCompare(second.name, undefined, { numeric: true, sensitivity: "base" }));
  }, [page.values.termId, page.values.termName, termsQuery.options]);
  const paymentTypeOptions = useMemo(() => {
    // Every active Payment Type, Cash included; cash is the Payment Type classified "Cash".
    const options: AppAdvancedDropdownOption[] = [
      ...paymentTypeStore.paymentTypes
        .filter((type) => type.status === "Active" && type.paymentType.trim())
        .sort((left, right) => left.sortOrder === right.sortOrder
          ? left.paymentType.localeCompare(right.paymentType)
          : left.sortOrder - right.sortOrder)
        .map((type) => ({
          label: type.type,
          name: type.paymentType,
          value: type.id,
        })),
    ];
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
  const paymentSchedules = page.values.paymentSchedules ?? [];
  const showPaymentSchedule = page.isReadonly ? paymentSchedules.length > 0 : selectedPaymentType?.type === "Check";
  const scheduleTerms = termsQuery.terms.map((term) => ({
    id: term.id,
    name: term.name,
    datemode: term.datemode,
    period: term.period,
    downpayment: term.downpayment,
    downpaymentType: term.downpaymentType,
  }));
  const isBankTransfer = selectedPaymentType?.type === "Bank Transfer";
  const isDigitalWallet = selectedPaymentType?.type === "Digital Wallet";
  const isSingleBank = selectedPaymentType?.type === "Check" || selectedPaymentType?.type === "Debit Memo";

  return (
    <div className="grid gap-2.5 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields">
        <div className="grid min-w-0 content-start gap-2.5">
          <div className="min-w-0">
            <TransactionField compact label="Requestor Name" error={page.errors.partyName} isRequired>
              <AppLookupDropdown
                value={page.values.partyCode}
                options={partyOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Requestor Name"}
                searchPlaceholder="Search Requestor Name"
                emptyMessage={partyQuery.isLoading ? "Loading Requestor Name options..." : "No Requestor Name options found."}
                addAction={!page.isReadonly ? { label: "Add Requestor", onClick: onOpenPartyDrawer } : undefined}
                onOpen={() => void partyQuery.refetch()}
                onSearchChange={setPartySearch}
                onChange={(code, name) => {
                  const party = partyQuery.data?.find((option) => option.partyCode === code || option.value === code);
                  if (party) page.selectRequestor({ ...party, partyCode: party.partyCode, partyName: party.partyName || name });
                  else {
                    page.updateField("partyCode", code);
                    page.updateField("partyName", name);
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
                  responsibilityCenterQuery.isLoading ? "Loading Responsibility Center options..." : "No Responsibility Center options found."
                }
                onOpen={() => void responsibilityCenterQuery.refetch()}
                onSearchChange={setResponsibilityCenterSearch}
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
                placeholder={page.isReadonly ? "" : "Select Project Name"}
                searchPlaceholder="Search Project Name"
                emptyMessage={projectQuery.isLoading ? "Loading Project Name options..." : "No Project Name options found."}
                onOpen={() => void projectQuery.refetch()}
                addAction={!page.isReadonly ? { label: "Add Project", onClick: onOpenProjectDrawer } : undefined}
                onChange={(code, name) => {
                  page.updateField("projectCode", code);
                  page.updateField("projectName", name);
                }}
              />
            </TransactionField>
          </div>

          <div className="min-w-0">
            <TransactionField compact label="Payment Method" error={page.errors.paymentTypeName}>
              <AppAdvancedDropdown
                value={page.values.paymentTypeId || page.values.paymentTypeName || ""}
                options={paymentTypeOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Payment Method"}
                searchPlaceholder="Search Payment Method"
                addAction={!page.isReadonly && paymentTypeStore.permissions.canCreate
                  ? { label: "Add Payment Method", onClick: onOpenPaymentTypeDrawer }
                  : undefined}
                onChange={(value) => {
                  const paymentTypeId = String(value ?? "");
                  const type = paymentTypeOptions.find((option) => option.value === paymentTypeId);
                  const classification = paymentTypeStore.paymentTypes.find((record) => record.id === paymentTypeId)?.type;
                  page.updateField("paymentTypeId", paymentTypeId);
                  page.updateField("paymentTypeName", type?.name ?? "");
                  if (classification !== "Bank Transfer" && classification !== "Check" && classification !== "Debit Memo" && classification !== "Digital Wallet") {
                    page.updateField("bankId", "");
                    page.updateField("bankAccountNo", "");
                    page.updateField("bankName", "");
                  }
                  if (classification !== "Check") page.updateField("paymentSchedules", []);
                  if (classification !== "Bank Transfer") {
                    page.updateField("toBank", "");
                    page.updateField("toAccountNo", "");
                  }
                }}
              />
            </TransactionField>
          </div>

          <div className="min-w-0">
            <TransactionField compact label="Remarks" error={page.errors.remarks}>
              <AppLimitedTextarea
                value={page.values.remarks}
                readOnly={page.isReadonly}
                maxLength={500}
                onChange={(event) => page.updateField("remarks", event.target.value)}
                className={`${TransactionFieldClassName} min-h-24 max-w-full resize-y py-3`}
                placeholder={page.isReadonly ? "" : "Enter remarks (optional)..."}
              />
            </TransactionField>
          </div>
        </div>
      </TransactionSection>
      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields">
        <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
          <TransactionTextField compact
            value={page.values.transactionNo}
            isReadonly={page.isTransactionNumberReadonly}
            isRequired
            label="RFP No."
            error={page.errors.transactionNo}
            onValueChange={(value) => page.updateField("transactionNo", value)}
          />

          <TransactionDateField compact
            value={page.values.documentDate}
            isReadonly={page.isReadonly}
            isRequired
            label="RFP Date"
            error={page.errors.documentDate}
            onValueChange={(value) => page.updateField("documentDate", value)}
          />
          <TransactionField compact label="Terms">
            <AppAdvancedDropdown
              value={page.values.termId ?? ""}
              options={termOptions}
              preserveOptionOrder
              readOnly={page.isReadonly}
              placeholder={page.isReadonly ? "" : "Select Terms"}
              searchPlaceholder="Search Terms"
              addAction={!page.isReadonly && termsQuery.permissions.canCreate
                ? { label: "Add Terms", onClick: onOpenTermsDrawer }
                : undefined}
              onChange={(value) => {
                const termId = String(value ?? "");
                const term = termOptions.find((option) => option.value === termId);
                page.updateField("termId", termId);
                page.updateField("termName", term?.name ?? "");
              }}
            />
          </TransactionField>
          {showPaymentSchedule ? (
            <TransactionField compact controlId="rfp-payment-schedule" label="Payment Schedule" error={page.errors.paymentSchedules}>
              <button
                id="rfp-payment-schedule"
                type="button"
                disabled={termsQuery.isLoading}
                onClick={() => setIsPaymentScheduleOpen(true)}
                className="inline-flex h-8 w-full min-w-0 items-center justify-start gap-2 rounded-none border border-darknavy/15 bg-white px-3 text-sm font-semibold text-darknavy shadow-sm transition hover:border-skyblue hover:bg-skyblue/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CalendarClock className="h-4 w-4 text-skyblue" aria-hidden="true" />
                <span>{paymentSchedules.length ? `View Schedule (${paymentSchedules.length})` : "Payment Schedule"}</span>
              </button>
              <PurchaseOrderPaymentScheduleModal
                availableTerms={scheduleTerms}
                currencyCode={page.values.currency}
                isOpen={isPaymentScheduleOpen}
                isReadonly={page.isReadonly}
                keepSavedRows
                poDate={page.values.documentDate}
                schedules={paymentSchedules}
                termId={page.values.termId}
                termsOfPayment={page.values.termName ?? ""}
                totalAmount={page.totals.totalAmount}
                totalAmountLabel="Net Payable"
                onClose={() => setIsPaymentScheduleOpen(false)}
                onSave={(rows) => page.updateField("paymentSchedules", rows)}
              />
            </TransactionField>
          ) : null}
          <TransactionDateTimeField compact
            value={page.values.dateNeeded}
            isReadonly={page.isReadonly}
            isRequired
            label="Date Needed"
            minDate={page.values.documentDate}
            error={page.errors.dateNeeded}
            onValueChange={(value) => page.updateField("dateNeeded", value)}
          />
          <TransactionField compact controlId="rfp-currency" label="Currency" error={page.errors.currency} isRequired>
            <AppAdvancedDropdown
              id="rfp-currency"
              className="w-full min-w-0"
              value={page.values.currency}
              readOnly={page.isReadonly}
              isClearable={false}
              options={page.currencyOptions}
              placeholder={page.isReadonly ? "" : "Currency"}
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
              placeholder={page.isReadonly ? "" : "0.00"}
            />
          </TransactionField>

          {isBankTransfer || isDigitalWallet || isSingleBank ? (
            <TransactionField compact label={isBankTransfer ? "From Bank" : "Bank"} isRequired={isBankTransfer || isDigitalWallet} error={page.errors.bankId}>
              <AppLookupDropdown
                value={selectedBank?.id ?? page.values.bankId ?? page.values.bankAccountNo ?? ""}
                options={bankOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Bank"}
                searchPlaceholder="Search Bank or Account No."
                emptyMessage={bankStore.isLoading ? "Loading Bank options..." : "No Bank options found."}
                addAction={!page.isReadonly && bankStore.permissions.canCreate
                  ? { label: "Add Bank", onClick: onOpenBankDrawer }
                  : undefined}
                onChange={(value) => {
                  const bank = bankStore.banks.find((option) => option.id === value);
                  page.updateField("bankId", bank?.id ?? "");
                  page.updateField("bankAccountNo", bank?.accountNumber ?? "");
                  page.updateField("bankName", bank?.bankName ?? "");
                }}
              />
            </TransactionField>
          ) : null}
          {isBankTransfer || isDigitalWallet ? (
            <TransactionTextField compact value={page.values.bankAccountNo ?? ""} isReadonly isRequired label="Account No." onValueChange={() => undefined} />
          ) : null}
          {isBankTransfer ? (
            <>
              <TransactionField compact label="To Bank" isRequired error={page.errors.toBank}>
                <input
                  value={page.values.toBank ?? ""}
                  maxLength={120}
                  readOnly={page.isReadonly}
                  onChange={(event) => page.updateField("toBank", event.target.value)}
                  className={TransactionFieldClassName}
                />
              </TransactionField>
              <TransactionField compact label="Account No." isRequired error={page.errors.toAccountNo}>
                <input
                  value={page.values.toAccountNo ?? ""}
                  maxLength={120}
                  readOnly={page.isReadonly}
                  onChange={(event) => page.updateField("toAccountNo", event.target.value)}
                  className={TransactionFieldClassName}
                />
              </TransactionField>
            </>
          ) : null}
          <TransactionTextField compact value={page.values.status} isReadonly label="Status" onValueChange={() => undefined} />
        </div>
      </TransactionSection>
    </div>
  );
}
