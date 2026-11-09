import { useMemo } from "react";
import { BankMasterfileStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/bank-masterfile/BankMasterfileConstants";
import {
  RequestForPaymentPartyOptions,
  RequestForPaymentProjectOptions,
  RequestForPaymentResponsibilityCenterLookupOptions,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import { createProjectCodeLookupOptions } from "@gr8books/frontend/products/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import type { RequestForPaymentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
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
  const projectQuery = useProjectMaintenanceLookup();
  const termsQuery = useTermDropdownOptions();
  const paymentTypeStore = usePaymentTypeStore();
  const bankStore = useBankMasterfileStore();
  const selectedBank = bankStore.banks.find((bank) =>
    bank.status === BankMasterfileStatuses.Active && (bank.id === page.values.bankId ||
      (bank.accountNumber === page.values.bankAccountNo && bank.bankName === page.values.bankName)),
  );
  const bankOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options: AppAdvancedDropdownOption[] = bankStore.banks
      .filter((bank) => bank.status === BankMasterfileStatuses.Active)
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
  const partyOptions = useMemo(() => {
    const options = RequestForPaymentPartyOptions.map((party) =>
      party.value === page.values.partyCode && page.values.partyName
        ? { ...party, name: page.values.partyName }
        : party,
    );
    if (page.values.partyCode && !options.some((party) => party.value === page.values.partyCode)) {
      options.unshift({
        label: page.values.partyCode,
        name: page.values.partyName || page.values.partyCode,
        value: page.values.partyCode,
      });
    }
    return options;
  }, [page.values.partyCode, page.values.partyName]);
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
    return options.sort((first, second) => first.name.localeCompare(second.name, undefined, { numeric: true, sensitivity: "base" }));
  }, [page.values.termId, page.values.termName, termsQuery.options]);
  const paymentTypeOptions = useMemo(() => {
    const options: AppAdvancedDropdownOption[] = [
      { label: "Cash", name: "Cash", value: "cash" },
      ...paymentTypeStore.paymentTypes
        .filter((type) => type.status === "Active" && type.paymentType.trim() && type.paymentType.trim().toLowerCase() !== "cash")
        .sort((left, right) => left.sortOrder === right.sortOrder
          ? left.paymentType.localeCompare(right.paymentType)
          : left.sortOrder - right.sortOrder)
        .map((type) => ({
          description: type.description || type.type,
          label: type.type,
          name: type.paymentType,
          value: type.id,
        })),
    ];
    const selectedValue = page.values.paymentTypeName?.trim().toLowerCase() === "cash"
      ? "cash"
      : page.values.paymentTypeId || page.values.paymentTypeName || "";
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
  const isBankTransfer = selectedPaymentType?.type === "Bank Transfer";
  const isDigitalWallet = selectedPaymentType?.type === "Digital Wallet";
  const isSingleBank = selectedPaymentType?.type === "Check" || selectedPaymentType?.type === "Debit Memo";

  return (
    <div className="grid gap-2.5 xl:grid-cols-2">
      <TransactionSection collapsible number={1} title="General Information" className="transaction-compact-fields transaction-square-compact-fields @container min-w-0">
        <div className="grid min-w-0 gap-2.5 [&>div>div]:grid-cols-1 @min-[700px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @min-[700px]:[&>div>div]:grid-cols-[10rem_minmax(0,1fr)] @min-[700px]:[&>div:nth-child(3)>div]:grid-cols-[max-content_minmax(0,1fr)]">
          <div className="min-w-0 @min-[700px]:col-span-2">
            <TransactionField compact label="Requestor Name" error={page.errors.partyName} isRequired>
              <AppLookupDropdown
                value={page.values.partyCode}
                options={partyOptions}
                readOnly={page.isReadonly}
                placeholder={page.isReadonly ? "" : "Select Requestor Name"}
                searchPlaceholder="Search Requestor Name"
                addAction={!page.isReadonly ? { label: "Add Requestor", onClick: onOpenPartyDrawer } : undefined}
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
                placeholder={page.isReadonly ? "" : "Select Responsibility Center"}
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
                placeholder={page.isReadonly ? "" : "Select Project Name"}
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
            <TransactionField compact label="Payment Method" error={page.errors.paymentTypeName} isRequired>
              <AppAdvancedDropdown
                value={page.values.paymentTypeName?.trim().toLowerCase() === "cash"
                  ? "cash"
                  : page.values.paymentTypeId || page.values.paymentTypeName || ""}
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
                  page.updateField("paymentTypeId", paymentTypeId === "cash" ? "" : paymentTypeId);
                  page.updateField("paymentTypeName", type?.name ?? "");
                  if (classification !== "Bank Transfer" && classification !== "Check" && classification !== "Debit Memo" && classification !== "Digital Wallet") {
                    page.updateField("bankId", "");
                    page.updateField("bankAccountNo", "");
                    page.updateField("bankName", "");
                  }
                  if (classification !== "Bank Transfer") {
                    page.updateField("toBank", "");
                    page.updateField("toAccountNo", "");
                  }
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
                placeholder={page.isReadonly ? "" : "Enter remarks (optional)..."}
              />
            </TransactionField>
          </div>
        </div>
      </TransactionSection>
      <TransactionSection collapsible number={2} title="Voucher Information" className="transaction-compact-fields transaction-square-compact-fields @container min-w-0">
        <div className="grid min-w-0 content-start gap-2.5 [&>div]:grid-cols-1 @min-[480px]:grid-cols-2 @min-[700px]:[&>div]:grid-cols-[7.5rem_minmax(0,1fr)]">
          <TransactionTextField compact
            value={page.values.transactionNo}
            isReadonly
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
          <TransactionDateField compact
            value={page.values.dateNeeded}
            isReadonly={page.isReadonly}
            isRequired
            label="Date Needed"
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
