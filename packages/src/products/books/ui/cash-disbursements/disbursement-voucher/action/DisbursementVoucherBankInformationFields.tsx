import type { DisbursementVoucherBankInformationFieldsProps } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { TransactionDateField, TransactionDateInput, TransactionField, TransactionFieldClassName, TransactionTextField } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import {
  DisbursementVoucherPaymentFields,
  getPaymentTypeDetailKind,
} from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherPaymentFields";

export function DisbursementVoucherBankInformationFields({
  bankAccounts,
  canAddBankAccount,
  errors,
  isMultiCheckNumber,
  isReadonly,
  onOpenBankAccountDrawer,
  onUpdateBankAccount,
  onUpdatePaymentDetails,
  paymentType,
  paymentTypeRecord,
  paymentTypeRecords,
  values,
}: DisbursementVoucherBankInformationFieldsProps) {
  const selectedPaymentTypeRecord = paymentTypeRecord ?? paymentTypeRecords.find((record) => record.paymentType === paymentType) ?? null;
  const paymentDetailKind = getPaymentTypeDetailKind(paymentType, selectedPaymentTypeRecord);
  const shouldShowCheckDetails = paymentDetailKind === "with-bank";
  const doesNotRequireBankInformation = !paymentDetailKind || paymentDetailKind === "cash";

  if (doesNotRequireBankInformation) {
    return null;
  }

  return (
    <div className="transaction-compact-fields transaction-square-compact-fields min-w-0">
      <div className="transaction-form-columns grid min-w-0 content-start gap-2.5 items-start">
        <DisbursementVoucherPaymentFields
          bankAccounts={bankAccounts}
          canAddBankAccount={canAddBankAccount}
          errors={errors}
          isReadonly={isReadonly}
          isMultiCheckNumber={isMultiCheckNumber}
          onOpenBankAccountDrawer={onOpenBankAccountDrawer}
          paymentType={paymentType}
          paymentTypeRecord={selectedPaymentTypeRecord}
          values={values}
          onUpdateBankAccount={onUpdateBankAccount}
          onUpdatePaymentDetails={onUpdatePaymentDetails}
        />
        <div className="grid min-w-0 content-start gap-2.5">
          <TransactionTextField compact value={values.voucherNo} isReadonly isRequired label="DV No." error={errors.voucherNo} onValueChange={() => undefined} />
          <TransactionDateField compact value={values.voucherDate} isReadonly={isReadonly} isRequired label="DV Date" error={errors.voucherDate} onValueChange={() => undefined} />
          {shouldShowCheckDetails && !isMultiCheckNumber ? (
            <TransactionField compact controlId="disbursement-voucher-payment-check-date" error={errors.checkDate} isRequired label="Check Date">
              <TransactionDateInput
                id="disbursement-voucher-payment-check-date"
                label="Check Date"
                value={values.paymentDetails.checkDate || values.voucherDate}
                readOnly={isReadonly}
                onChange={(value) => onUpdatePaymentDetails({ checkDate: value })}
                className={`${TransactionFieldClassName}${isReadonly ? " transaction-readonly-placeholder" : ""}`}
              />
            </TransactionField>
          ) : null}
          {shouldShowCheckDetails ? (
            <TransactionField compact controlId="disbursement-voucher-payment-check-status" label="Check Status">
              <input id="disbursement-voucher-payment-check-status" value={values.paymentDetails.checkStatus ?? ""} readOnly className={`${TransactionFieldClassName} !bg-darknavy/5 text-darknavy/60`} />
            </TransactionField>
          ) : null}
          <TransactionTextField compact value={values.status} isReadonly label="Status" error={errors.status} onValueChange={() => undefined} />
        </div>
      </div>
    </div>
  );
}
