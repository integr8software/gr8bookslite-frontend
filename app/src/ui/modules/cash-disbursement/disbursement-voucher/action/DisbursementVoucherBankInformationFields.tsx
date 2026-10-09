import type { DisbursementVoucherBankInformationFieldsProps } from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { TransactionField, TransactionFieldClassName, TransactionTextField } from "@/app/src/ui/shared/transaction-setup/TransactionFormFields";
import {
  DisbursementVoucherPaymentFields,
  getPaymentTypeDetailKind,
} from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherPaymentFields";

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
    <div className="min-w-0">
      <div className="grid min-w-0 items-start gap-x-8 gap-y-5 md:grid-cols-2">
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
        <div className="grid min-w-0 content-start gap-4">
          <TransactionTextField value={values.voucherNo} isReadonly isRequired label="DV No." error={errors.voucherNo} onValueChange={() => undefined} />
          <TransactionTextField value={values.voucherDate} isReadonly={isReadonly} isRequired label="DV Date" error={errors.voucherDate} type="date" onValueChange={() => undefined} />
          {shouldShowCheckDetails && !isMultiCheckNumber ? (
            <TransactionField controlId="disbursement-voucher-payment-check-date" error={errors.checkDate} isRequired label="Check Date">
              <input
                id="disbursement-voucher-payment-check-date"
                type="date"
                value={values.paymentDetails.checkDate || values.voucherDate}
                readOnly={isReadonly}
                onChange={(event) => onUpdatePaymentDetails({ checkDate: event.target.value })}
                className={TransactionFieldClassName}
              />
            </TransactionField>
          ) : null}
          {shouldShowCheckDetails ? (
            <TransactionField controlId="disbursement-voucher-payment-check-status" label="Check Status">
              <input id="disbursement-voucher-payment-check-status" value={values.paymentDetails.checkStatus ?? ""} readOnly className={`${TransactionFieldClassName} !bg-darknavy/5 text-darknavy/60`} />
            </TransactionField>
          ) : null}
          <TransactionTextField value={values.status} isReadonly label="Status" error={errors.status} onValueChange={() => undefined} />
        </div>
      </div>
    </div>
  );
}
