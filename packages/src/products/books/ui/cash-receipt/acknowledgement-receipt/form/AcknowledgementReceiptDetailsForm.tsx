import { useMemo, type ReactNode } from "react";
import type { AcknowledgementReceiptFormValues } from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { useBankMasterfileStore, useNextBankCheckNumber } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import { fetchAcknowledgementReceipts } from "@gr8books/frontend/products/books/services/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptApi";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { isCashPaymentClassification } from "@gr8books/frontend/products/books/data/financial-maintenance/payment-type/PaymentTypeData";

type AcknowledgementReceiptDetailsFormProps = {
  section: "customer" | "receipt";
  /** The debit account is fixed to the fund (count sheet recognition or recovery); defaults to any count sheet link. */
  isSettlementAccountLocked?: boolean;
  currencyOptions: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  isAddMode: boolean;
  isTransactionNumberReadonly: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  paymentTypeOptions: AppAdvancedDropdownOption[];
  receiptCodeLabel?: string;
  values: AcknowledgementReceiptFormValues;
  onOpenPartyDrawer: () => void;
  onOpenBankDrawer: () => void;
  onOpenPaymentTypeDrawer: () => void;
  onCurrencyChange: (currencyCode: string) => void;
  onUpdateField: <Key extends keyof AcknowledgementReceiptFormValues>(key: Key, value: AcknowledgementReceiptFormValues[Key]) => void;
};

export function AcknowledgementReceiptDetailsForm({
  section,
  isSettlementAccountLocked,
  currencyOptions,
  isReadonly,
  isAddMode,
  isTransactionNumberReadonly,
  onOpenPartyDrawer,
  onOpenBankDrawer,
  onOpenPaymentTypeDrawer,
  onCurrencyChange,
  onUpdateField,
  partyOptions,
  paymentTypeOptions,
  receiptCodeLabel = "AR",
  values,
}: AcknowledgementReceiptDetailsFormProps) {
  const selectedPaymentTypeId = values.paymentId || paymentTypeOptions.find((option) => option.name === values.paymentType)?.value || "";
  const isBankTransfer =
    paymentTypeOptions.find((option) => option.value === selectedPaymentTypeId)?.label === "Bank Transfer" ||
    /transfer|instapay|pesonet|wire/i.test(values.paymentType);
  const selectedPaymentType = paymentTypeOptions.find((option) => option.value === selectedPaymentTypeId);
  const isCheck = isCheckPaymentType(values.paymentType) ||
    isCheckPaymentType(selectedPaymentType?.name ?? "") ||
    isCheckPaymentType(selectedPaymentType?.label ?? "") ||
    (Boolean(values.checkNo.trim()) && !isCashPaymentClassification(selectedPaymentType?.label ?? values.paymentClassification) && !isBankTransfer);
  const hasPaymentFields = isCheck || isBankTransfer;
  const { banks, permissions } = useBankMasterfileStore();
  const matchingBanks = banks.filter((bank) => bank.bankName.toLowerCase() === values.bankName.trim().toLowerCase());
  const selectedBank = banks.find((bank) => bank.id === values.fromBank) ?? (values.bankName && matchingBanks.length === 1 ? matchingBanks[0] : undefined);
  useNextBankCheckNumber(selectedBank, values.checkNo, section === "receipt" && !isReadonly && isCheck && !values.isMultiCheckNumber, fetchAcknowledgementReceipts, (checkNo) => {
    if (selectedBank && !values.fromBank) onUpdateField("fromBank", selectedBank.id);
    onUpdateField("checkNo", checkNo);
  });
  const canAddPaymentType = usePaymentTypeStore((state) => state.permissions.canCreate);
  const canAddParty = usePartyManagementStore((state) => state.permissions.canCreate);
  const bankOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = banks
      .filter((bank) => bank.status === "Active")
      .map((bank): AppAdvancedDropdownOption => ({
        description: bank.accountTitle,
        label: bank.accountNumber,
        name: bank.branch ? `${bank.bankName} (${bank.branch})` : bank.bankName,
        value: bank.id,
      }));
    if (values.fromBank && !options.some((option) => option.value === values.fromBank)) {
      options.unshift({ label: values.fromAccountNo ?? "", name: values.fromBank, value: values.fromBank });
    }
    if (values.bankName && !options.some((option) => option.name === values.bankName || option.value === values.fromBank)) {
      options.unshift({ label: "", name: values.bankName, value: values.bankName });
    }
    return options;
  }, [banks, values.bankName, values.fromAccountNo, values.fromBank]);

  if (section === "customer") {
    return (
      <div className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-2.5">
        <FieldShell controlId="acknowledgement-receipt-party" label="Party Name" isRequired>
          <AppLookupDropdown
            id="acknowledgement-receipt-party"
            value={values.partyCode}
            readOnly={isReadonly}
            options={partyOptions}
            placeholder="Select Party Name"
            searchPlaceholder="Search Party Name"
            addAction={!isReadonly && canAddParty ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
            onChange={(partyCode, partyName) => {
              onUpdateField("partyCode", partyCode);
              onUpdateField("customerName", partyName);
            }}
          />
        </FieldShell>
        <FieldShell controlId="acknowledgement-receipt-payment-type" label="Payment Method" isRequired>
          <AppAdvancedDropdown
            id="acknowledgement-receipt-payment-type"
            value={selectedPaymentTypeId}
            readOnly={isReadonly}
            options={paymentTypeOptions}
            placeholder="Select Payment Method"
            searchPlaceholder="Search Payment Method"
            addAction={!isReadonly && canAddPaymentType ? { label: "Add Payment Method", onClick: onOpenPaymentTypeDrawer } : undefined}
            onChange={(value) => {
              const paymentId = String(value);
              const selectedOption = paymentTypeOptions.find((option) => option.value === paymentId);

              onUpdateField("paymentId", paymentId);
              onUpdateField("paymentClassification", selectedOption?.label ?? "");
              onUpdateField("paymentType", selectedOption?.name ?? paymentId);
              if (!(isSettlementAccountLocked ?? Boolean(values.pcfRfCountSheetId))) {
                onUpdateField("settlementAccountCode", "");
                onUpdateField("settlementAccountTitle", "");
              }
              if (selectedOption?.label !== "Bank Transfer" && !isCheckPaymentType(selectedOption?.label ?? "") && !isCheckPaymentType(selectedOption?.name ?? "")) {
                onUpdateField("fromBank", "");
                onUpdateField("fromAccountNo", "");
                onUpdateField("toBank", "");
                onUpdateField("toAccountNo", "");
              }
            }}
          />
        </FieldShell>
        <div className="transaction-form-columns grid min-w-0 content-start gap-2.5 receipt-currency-row">
          <FieldShell controlId="acknowledgement-receipt-currency" label="Currency" className="receipt-currency-field" isRequired>
            <AppAdvancedDropdown
              id="acknowledgement-receipt-currency"
              className="w-full min-w-0"
              value={values.currency}
              readOnly={isReadonly}
              isClearable={false}
              menuMinWidth={320}
              options={currencyOptions}
              placeholder="Select Currency"
              searchPlaceholder="Search Currency"
              onChange={(value) => onCurrencyChange(String(value))}
            />
          </FieldShell>
          <FieldShell controlId="acknowledgement-receipt-exchange-rate" label="Exchange Rate" compact>
            <MoneyNumberField
              id="acknowledgement-receipt-exchange-rate"
              value={values.exchangeRate}
              readOnly={isReadonly}
              onValueChange={(value) => onUpdateField("exchangeRate", value)}
              className={`${FieldClassName} text-right tabular-nums`}
            />
          </FieldShell>
        </div>
        <FieldShell controlId="acknowledgement-receipt-remarks" label="Remarks">
          <AppLimitedTextarea
            placeholder="Enter remarks (optional)..."
            id="acknowledgement-receipt-remarks"
            value={values.remarks}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("remarks", event.target.value)}
            className={`${FieldClassName} min-h-24 py-3`}
            counterMode="used"
          />
        </FieldShell>
      </div>
    );
  }

  return (
    <div className="transaction-form-panel transaction-compact-fields transaction-square-compact-fields min-w-0">
      <div className="transaction-form-columns grid min-w-0 content-start gap-2.5">
        {hasPaymentFields ? (
          <div className="grid min-w-0 content-start gap-2.5">
            {isCheck ? (
              <>
                <FieldShell controlId="acknowledgement-receipt-bank-name" label="Deposit To">
                  <AppAdvancedDropdown
                    id="acknowledgement-receipt-bank-name"
                    value={values.fromBank || values.bankName}
                    readOnly={isReadonly}
                    options={bankOptions}
                    addAction={!isReadonly && permissions.canCreate ? { label: "Add Bank", onClick: onOpenBankDrawer } : undefined}
                    placeholder="Select Bank"
                    searchPlaceholder="Search Bank or Account No."
                    onChange={(value) => {
                      const bankId = String(value);
                      const selected = banks.find((bank) => bank.id === bankId);
                      onUpdateField("fromBank", selected?.id ?? "");
                      onUpdateField("fromAccountNo", selected?.accountNumber ?? "");
                      onUpdateField("bankName", selected?.bankName ?? "");
                      if (!(isSettlementAccountLocked ?? Boolean(values.pcfRfCountSheetId))) onUpdateField("settlementAccountCode", selected?.accountCode ?? "");
                      if (!(isSettlementAccountLocked ?? Boolean(values.pcfRfCountSheetId))) onUpdateField("settlementAccountTitle", selected?.accountTitle ?? "");
                    }}
                  />
                </FieldShell>
                <FieldShell controlId="acknowledgement-receipt-multi-check" label="Multi Check No.">
                  <AppSwitch
                    id="acknowledgement-receipt-multi-check"
                    variant="transactionField"
                    readOnly={isReadonly}
                    value={Boolean(values.isMultiCheckNumber)}
                    falseOption={{ label: "No", value: false }}
                    trueOption={{ label: "Yes", value: true }}
                    onChange={(nextValue) => onUpdateField("isMultiCheckNumber", nextValue)}
                  />
                </FieldShell>
                {!values.isMultiCheckNumber ? <>
                <FieldShell controlId="acknowledgement-receipt-check-no" label="Check No.">
                  <input
                    id="acknowledgement-receipt-check-no"
                    value={values.checkNo}
                    readOnly={isReadonly}
                    onChange={(event) => onUpdateField("checkNo", event.target.value)}
                    className={FieldClassName}
                  />
                </FieldShell>
                <FieldShell controlId="acknowledgement-receipt-check-date" label="Check Date">
                  <TransactionDateInput
                    id="acknowledgement-receipt-check-date"
                    label="Check Date"
                    value={values.checkDate}
                    readOnly={isReadonly}
                    onChange={(value) => onUpdateField("checkDate", value)}
                    className={FieldClassName}
                  />
                </FieldShell>
                </> : null}
              </>
            ) : null}
            {isBankTransfer ? (
              <>
                <FieldShell controlId="acknowledgement-receipt-from-bank" label="From Bank" isRequired>
                  <AppAdvancedDropdown
                    id="acknowledgement-receipt-from-bank"
                    value={values.fromBank ?? ""}
                    readOnly={isReadonly}
                    options={bankOptions}
                    addAction={!isReadonly && permissions.canCreate ? { label: "Add Bank", onClick: onOpenBankDrawer } : undefined}
                    placeholder="Select Bank"
                    searchPlaceholder="Search Bank or Account No."
                    onChange={(value) => {
                      const bankId = String(value);
                      const selected = banks.find((bank) => bank.id === bankId);
                      onUpdateField("fromBank", bankId);
                      onUpdateField("fromAccountNo", selected?.accountNumber ?? "");
                      if (!(isSettlementAccountLocked ?? Boolean(values.pcfRfCountSheetId))) onUpdateField("settlementAccountCode", selected?.accountCode ?? "");
                      if (!(isSettlementAccountLocked ?? Boolean(values.pcfRfCountSheetId))) onUpdateField("settlementAccountTitle", selected?.accountTitle ?? "");
                    }}
                  />
                </FieldShell>
                <FieldShell controlId="acknowledgement-receipt-from-account-no" label="From Account No." isRequired>
                  <input
                    id="acknowledgement-receipt-from-account-no"
                    value={values.fromAccountNo ?? ""}
                    readOnly
                    className={FieldClassName}
                  />
                </FieldShell>
                <FieldShell controlId="acknowledgement-receipt-to-bank" label="To Bank" isRequired>
                  <input
                    id="acknowledgement-receipt-to-bank"
                    value={values.toBank ?? ""}
                    readOnly={isReadonly}
                    onChange={(event) => onUpdateField("toBank", event.target.value)}
                    className={FieldClassName}
                  />
                </FieldShell>
                <FieldShell controlId="acknowledgement-receipt-to-account-no" label="To Account No." isRequired>
                  <input
                    id="acknowledgement-receipt-to-account-no"
                    value={values.toAccountNo ?? ""}
                    readOnly={isReadonly}
                    onChange={(event) => onUpdateField("toAccountNo", event.target.value)}
                    className={FieldClassName}
                  />
                </FieldShell>
              </>
            ) : null}
          </div>
        ) : null}

        <div className={hasPaymentFields ? "grid min-w-0 content-start gap-2.5" : "contents"}>
          <FieldShell controlId="acknowledgement-receipt-transaction-no" label={`${receiptCodeLabel} No.`} className={!hasPaymentFields ? "receipt-header-field" : undefined} isRequired>
            {isReadonly || isTransactionNumberReadonly ? (
              <output id="acknowledgement-receipt-transaction-no" className={`${FieldClassName} flex items-center`} style={ReadOnlyFieldStyle}>{values.receiptNo}</output>
            ) : (
              <input
                id="acknowledgement-receipt-transaction-no"
                value={values.receiptNo}
                onChange={(event) => onUpdateField("receiptNo", event.target.value)}
                className={FieldClassName}
              />
            )}
          </FieldShell>
          <FieldShell controlId="acknowledgement-receipt-document-date" label={`${receiptCodeLabel} Date`} className={!hasPaymentFields ? "receipt-header-field" : undefined} isRequired>
            <TransactionDateInput
              id="acknowledgement-receipt-document-date"
              label={`${receiptCodeLabel} Date`}
              value={values.receiptDate}
              readOnly={isReadonly}
              onChange={(value) => onUpdateField("receiptDate", value)}
              className={FieldClassName}
            />
          </FieldShell>
          <FieldShell controlId="acknowledgement-receipt-status" label="Status" className={!hasPaymentFields ? "receipt-header-field" : undefined}>
            <output id="acknowledgement-receipt-status" className={`${FieldClassName} flex items-center`} style={ReadOnlyFieldStyle}>{isAddMode ? "Open" : values.status}</output>
          </FieldShell>
        </div>
      </div>
    </div>
  );
}

function FieldShell({
  children,
  className,
  compact = false,
  controlId,
  isRequired = false,
  label,
}: {
  children: ReactNode;
  className?: string;
  compact?: boolean;
  controlId: string;
  isRequired?: boolean;
  label: string;
}) {
  return (
    <div
      data-transaction-field=""
      className={`grid min-w-0 gap-2 ${compact ? "[--transaction-form-label-width:max-content]" : ""} ${className ?? ""}`}
    >
      <label htmlFor={controlId} className="pt-2 text-sm font-semibold text-darknavy">
        {label}
        <ModuleFieldRequiredMark fallbackRequired={isRequired} label={label} />
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const FieldClassName =
  "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 read-only:bg-white read-only:text-darknavy disabled:bg-white disabled:text-darknavy";
const ReadOnlyFieldStyle = { height: "2rem", borderRadius: 0, borderColor: "var(--input-border)", fontSize: "0.9375rem" } as const;

function isCheckPaymentType(paymentType: string) {
  return /check|debit memo|with bank|^debit$/i.test(paymentType.trim());
}
