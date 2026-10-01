import type { DisbursementVoucherBankInformationFieldsProps } from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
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
  const doesNotRequireBankInformation = !paymentDetailKind || paymentDetailKind === "cash";

  return (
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
  );
}
