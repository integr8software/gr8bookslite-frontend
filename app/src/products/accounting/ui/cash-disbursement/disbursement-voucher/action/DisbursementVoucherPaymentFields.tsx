import type {
  DisbursementVoucherBankAccount,
  DisbursementVoucherPaymentFieldsProps,
} from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { PaymentTypeRecord as AppPaymentTypeRecord } from "@/app/src/products/accounting/types/financial-maintenance/payment-type/PaymentTypeTypes";
import {
  DisbursementVoucherBankSearchPlaceholder,
  DisbursementVoucherBankSelectPlaceholder,
} from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { FormField } from "@/app/src/shared/ui/form-controls/field-management/ModuleFormField";
import { TransactionField, TransactionFieldClassName } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFormFields";
import { AppAdvancedDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppSwitch } from "@/app/src/shared/ui/form-controls/AppSwitch";

export function DisbursementVoucherPaymentFields({
  bankAccounts,
  canAddBankAccount,
  errors,
  isReadonly,
  isMultiCheckNumber,
  onUpdateBankAccount,
  onUpdatePaymentDetails,
  onOpenBankAccountDrawer,
  paymentType,
  paymentTypeRecord,
  values,
}: DisbursementVoucherPaymentFieldsProps) {
  const kind = getPaymentTypeDetailKind(paymentType, paymentTypeRecord);
  const isDebitMemo = isDebitMemoPaymentType(paymentType, paymentTypeRecord);

  if (!paymentType || kind === "" || kind === "cash") {
    return null;
  }

  if (kind === "bank-transfer") {
    const fromBankAccounts = bankAccounts.filter((bankAccount) => {
      if (!values.paymentDetails.transferToBank) return true;
      const matchesBankName = bankAccount.bankName === values.paymentDetails.transferToBank;
      const matchesAccountNo = !values.paymentDetails.transferAccountNo || bankAccount.accountNo === values.paymentDetails.transferAccountNo;
      return !(matchesBankName && matchesAccountNo);
    });

    return (
      <div className="grid min-w-0 items-start gap-3 lg:grid-cols-3">
        <FormField
          className="min-w-0"
          htmlFor="disbursement-voucher-from-bank"
          error={errors.bankAccountCode}
          required
          label="From Bank"
        >
          <BankAccountDropdown
            bankAccounts={fromBankAccounts}
            id="disbursement-voucher-from-bank"
            isReadonly={isReadonly}
            showAccountTitle
            fallbackAccountNo={values.paymentDetails.bankAccountNo}
            fallbackName={values.paymentDetails.bankName}
            addAction={
              !isReadonly && canAddBankAccount
                ? {
                    label: "Add Bank",
                    onClick: onOpenBankAccountDrawer,
                  }
                : undefined
            }
            value={values.paymentDetails.bankAccountCode}
            onChange={onUpdateBankAccount}
          />
        </FormField>
        <FormField
          className="min-w-0"
          htmlFor="disbursement-voucher-to-bank"
          error={errors.transferToBank}
          required
          label="To Bank"
        >
          <input
            id="disbursement-voucher-to-bank"
            value={values.paymentDetails.transferToBank ?? ""}
            readOnly={isReadonly}
            onChange={(event) => onUpdatePaymentDetails({ transferToBank: event.target.value })}
            className={`${TransactionFieldClassName} !h-9`}
          />
        </FormField>
        <FormField
          className="min-w-0"
          htmlFor="disbursement-voucher-transfer-account-no"
          error={errors.transferAccountNo}
          required
          label="Account No."
        >
          <input
            id="disbursement-voucher-transfer-account-no"
            value={values.paymentDetails.transferAccountNo ?? ""}
            readOnly={isReadonly}
            onChange={(event) => onUpdatePaymentDetails({ transferAccountNo: event.target.value })}
            className={`${TransactionFieldClassName} !h-9`}
          />
        </FormField>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 content-start gap-4">
      <TransactionField
        controlId="disbursement-voucher-payment-bank"
        error={errors.bankAccountCode}
        isRequired
        label="From Bank"
      >
        <BankAccountDropdown
          bankAccounts={bankAccounts}
          id="disbursement-voucher-payment-bank"
          isReadonly={isReadonly}
          fallbackAccountNo={values.paymentDetails.bankAccountNo}
          fallbackName={values.paymentDetails.bankName}
          addAction={
            !isReadonly && canAddBankAccount
              ? {
                  label: "Add Bank",
                  onClick: onOpenBankAccountDrawer,
                }
              : undefined
          }
          value={values.paymentDetails.bankAccountCode}
          onChange={onUpdateBankAccount}
        />
      </TransactionField>
      <TransactionField
        controlId="disbursement-voucher-payment-payee"
        error={errors.payee}
        isRequired
        label="Payee"
      >
        <input
          id="disbursement-voucher-payment-payee"
          value={values.paymentDetails.payee ?? values.partyName}
          readOnly={isReadonly}
          onChange={(event) => onUpdatePaymentDetails({ payee: event.target.value })}
          className={TransactionFieldClassName}
        />
      </TransactionField>
      {!isMultiCheckNumber ? (
        <TransactionField
          controlId="disbursement-voucher-payment-document-no"
          error={errors.checkNo}
          isRequired
          label={isDebitMemo ? "Debit Memo No." : "Check No."}
        >
          <input
            id="disbursement-voucher-payment-document-no"
            value={values.paymentDetails.checkNo}
            readOnly={isReadonly}
            onChange={(event) => onUpdatePaymentDetails({ checkNo: event.target.value })}
            className={TransactionFieldClassName}
          />
        </TransactionField>
      ) : null}
      {kind === "with-bank" ? (
        <TransactionField label={isDebitMemo ? "Multi Debit Memo No." : "Multi Check No."}>
          <AppSwitch
            compact
            readOnly={isReadonly}
            value={isMultiCheckNumber}
            falseOption={{ label: "No", value: false }}
            trueOption={{ label: "Yes", value: true }}
            onChange={(nextIsMultiCheckNumber) =>
              onUpdatePaymentDetails({
                checkNo: nextIsMultiCheckNumber ? "" : values.paymentDetails.checkNo,
                isMultiCheckNumber: nextIsMultiCheckNumber,
              })
            }
          />
        </TransactionField>
      ) : null}
    </div>
  );
}

function BankAccountDropdown({
  addAction,
  bankAccounts,
  fallbackAccountNo,
  fallbackName,
  id,
  isReadonly,
  onChange,
  showAccountTitle = false,
  value,
}: {
  addAction?: {
    label: string;
    onClick: () => void;
  };
  bankAccounts: DisbursementVoucherBankAccount[];
  fallbackAccountNo?: string;
  fallbackName?: string;
  id?: string;
  isReadonly: boolean;
  onChange: (accountCode: string) => void;
  showAccountTitle?: boolean;
  value: string;
}) {
  const options = createBankAccountOptions(bankAccounts, {
    fallbackAccountNo,
    fallbackName,
    fallbackValue: value,
    showAccountTitle,
  });

  return (
    <AppAdvancedDropdown
      addAction={addAction}
      id={id}
      value={value}
      readOnly={isReadonly}
      options={options}
      placeholder={DisbursementVoucherBankSelectPlaceholder}
      searchPlaceholder={DisbursementVoucherBankSearchPlaceholder}
      onChange={(nextValue) => onChange(String(nextValue))}
    />
  );
}

function createBankAccountOptions(
  bankAccounts: DisbursementVoucherBankAccount[],
  options: {
    fallbackAccountNo?: string;
    fallbackName?: string;
    fallbackValue?: string;
    showAccountTitle?: boolean;
  } = {},
): AppAdvancedDropdownOption[] {
  const list: AppAdvancedDropdownOption[] = bankAccounts.map((bankAccount) => ({
    description: options.showAccountTitle ? bankAccount.accountTitle : undefined,
    label: bankAccount.accountNo,
    name: formatBankBranchName(bankAccount),
    value: bankAccount.accountCode,
  }));

  if (options.fallbackValue && !list.some((opt) => opt.value === options.fallbackValue)) {
    list.unshift({
      description: options.fallbackAccountNo,
      label: options.fallbackAccountNo || options.fallbackValue,
      name: options.fallbackName || options.fallbackValue,
      value: options.fallbackValue,
    });
  }

  return list;
}

function formatBankBranchName(bankAccount: DisbursementVoucherBankAccount) {
  return bankAccount.branch ? `${bankAccount.bankName} (${bankAccount.branch})` : bankAccount.bankName;
}

export function getPaymentTypeDetailKind(paymentType: string, paymentTypeRecord?: AppPaymentTypeRecord | null) {
  if (paymentTypeRecord?.type === "Debit Memo") {
    return "with-bank";
  }

  if (paymentTypeRecord?.type === "Check") {
    return "with-bank";
  }

  if (paymentTypeRecord?.type === "Bank Transfer") {
    return "bank-transfer";
  }

  if (paymentTypeRecord?.type === "Digital Wallet") {
    return "bank-transfer";
  }

  const normalizedPaymentType = paymentType.trim().toLowerCase();

  if (!normalizedPaymentType) {
    return "";
  }

  if (normalizedPaymentType.includes("bank transfer") || normalizedPaymentType.includes("wire") || normalizedPaymentType === "transfer") {
    return "bank-transfer";
  }

  if (normalizedPaymentType.includes("check")) {
    return "with-bank";
  }

  if (normalizedPaymentType.includes("debit memo")) {
    return "with-bank";
  }

  if (
    normalizedPaymentType.includes("instapay") ||
    normalizedPaymentType.includes("pesonet") ||
    normalizedPaymentType.includes("peso net") ||
    normalizedPaymentType.includes("ewallet") ||
    normalizedPaymentType.includes("e-wallet") ||
    normalizedPaymentType.includes("wallet") ||
    normalizedPaymentType.includes("online")
  ) {
    return "bank-transfer";
  }

  if (normalizedPaymentType === "cash" || normalizedPaymentType.includes("g-cash")) {
    return "cash";
  }

  return "";
}

function isDebitMemoPaymentType(paymentType: string, paymentTypeRecord?: AppPaymentTypeRecord | null) {
  return paymentTypeRecord?.type === "Debit Memo" || paymentType.trim().toLowerCase().includes("debit memo");
}
