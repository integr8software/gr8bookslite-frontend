import type {
  DisbursementVoucherBankAccount,
  DisbursementVoucherPaymentFieldsProps,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { PaymentTypeRecord as AppPaymentTypeRecord } from "@/app/src/types/modules/financial-maintenance/payment-type/PaymentTypeTypes";
import { DisbursementVoucherBankSelectPlaceholder } from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { ModuleUi2Field, ModuleUi2Select, moduleUi2ControlClassName } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2";
import { Plus } from "lucide-react";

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
      const matchesAccountNo =
        !values.paymentDetails.transferAccountNo || bankAccount.accountNo === values.paymentDetails.transferAccountNo;
      return !(matchesBankName && matchesAccountNo);
    });

    return (
      <div className="grid min-w-0 gap-2.5">
        <ModuleUi2Field label="From Bank" required error={errors.bankAccountCode}>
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
        </ModuleUi2Field>
        <ModuleUi2Field label="To Bank" required error={errors.transferToBank}>
          <input
            id="disbursement-voucher-to-bank"
            value={values.paymentDetails.transferToBank ?? ""}
            readOnly={isReadonly}
            onChange={(event) => onUpdatePaymentDetails({ transferToBank: event.target.value })}
            className={`${moduleUi2ControlClassName} !text-black`}
          />
        </ModuleUi2Field>
        <ModuleUi2Field label="Account No." required error={errors.transferAccountNo}>
          <input
            id="disbursement-voucher-transfer-account-no"
            value={values.paymentDetails.transferAccountNo ?? ""}
            readOnly={isReadonly}
            onChange={(event) => onUpdatePaymentDetails({ transferAccountNo: event.target.value })}
            className={`${moduleUi2ControlClassName} !text-black`}
          />
        </ModuleUi2Field>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 content-start gap-2.5">
      <ModuleUi2Field label="From Bank" required error={errors.bankAccountCode}>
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
      </ModuleUi2Field>
      {kind === "with-bank" ? (
        <ModuleUi2Field label={isDebitMemo ? "Multi Debit Memo No." : "Multi Check No."}>
          <div className="flex h-8 items-center justify-between border border-[#aeb5bf] px-2 text-[13px] text-black">
            <span>{isMultiCheckNumber ? "Yes" : "No"}</span>
            <input
              type="checkbox"
              checked={isMultiCheckNumber}
              disabled={isReadonly}
              onChange={(event) =>
                onUpdatePaymentDetails({
                  checkNo: event.target.checked ? "" : values.paymentDetails.checkNo,
                  isMultiCheckNumber: event.target.checked,
                })
              }
              aria-label="Enable multiple check numbers"
            />
          </div>
        </ModuleUi2Field>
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
    <div className="flex min-w-0 gap-1.5">
      <ModuleUi2Select
        id={id}
        value={value}
        disabled={isReadonly}
        options={options}
        placeholder={DisbursementVoucherBankSelectPlaceholder.replaceAll("-", "").trim()}
        onChange={(event) => onChange(event.target.value)}
        className="flex-1 !text-black"
      />
      {addAction ? (
        <button
          type="button"
          className="grid h-8 w-8 shrink-0 place-items-center border border-[#173e75] text-black"
          onClick={addAction.onClick}
          aria-label={addAction.label}
        >
          <Plus className="h-4 w-4" />
        </button>
      ) : null}
    </div>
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
