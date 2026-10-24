"use client";
import { getSingleSelectedValue } from "@gr8books/books/data/party-management/PartyInformationTabsData";
import { PartyManagementFieldClassName } from "@gr8books/books/constants/party-management/PartyManagementConstants";
import { useBankAccountLookup } from "@gr8books/books/hooks/financial-maintenance/bank-masterfile/useBankAccountLookup";
import type { PartyBankInformationTabProps } from "@gr8books/books/types/party-management/PartyInformationTabsTypes";
import { Field } from "@gr8books/books/ui/party-management/forms/PartyInformationField";
import { AppAdvancedDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

export function PartyBankInformationTab({
  errors,
  isReadonly,
  paymentTypeOptions,
  values,
  canAddPaymentType,
  onAddPaymentType,
  onUpdateField,
  onInputChange,
  onSelectPaymentType,
  isDetailsDisabled,
}: PartyBankInformationTabProps) {
  const bankLookup = useBankAccountLookup({ includeInactive: true });

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Default Payment Type" error={errors.defaultPaymentTypeId}>
          <AppAdvancedDropdown
            addAction={
              canAddPaymentType && onAddPaymentType
                ? {
                    disabled: isDetailsDisabled,
                    label: "Add Payment Type",
                    onClick: onAddPaymentType,
                  }
                : undefined
            }
            disabled={isDetailsDisabled}
            emptyMessage="No matching payment type found."
            options={paymentTypeOptions ?? []}
            placeholder="--Select Payment Type--"
            searchPlaceholder="Search Payment Type"
            value={values.defaultPaymentTypeId}
            onChange={
              onSelectPaymentType ??
              ((val) =>
                onUpdateField(
                  "defaultPaymentTypeId",
                  getSingleSelectedValue(val),
                ))
            }
          />
        </Field>
        <Field label="Default Company Bank Account (Source)" error={errors.defaultBankAccountId}>
          <AppAdvancedDropdown
            disabled={isDetailsDisabled}
            emptyMessage={
              bankLookup.isLoading
                ? "Loading banks..."
                : bankLookup.isError
                  ? "Unable to load banks. Check your session and try again."
                  : "No banks found in Bank Masterfile."
            }
            options={bankLookup.data ?? []}
            placeholder="--Select Bank Account--"
            readOnly={isReadonly}
            searchPlaceholder="Search Bank Account"
            value={values.defaultBankAccountId}
            onChange={(value) =>
              onUpdateField("defaultBankAccountId", getSingleSelectedValue(value))
            }
          />
        </Field>
        <Field label="Party Bank (Destination)" error={errors.defaultBank}>
          <input
            name="defaultBank"
            value={values.defaultBank}
            onChange={onInputChange}
            readOnly={isReadonly}
            disabled={isDetailsDisabled && !isReadonly}
            maxLength={255}
            className={PartyManagementFieldClassName}
            placeholder="Enter party bank"
          />
        </Field>
        <Field label="Party Bank Account No. (Destination)" error={errors.defaultBankAccountNo}>
          <input
            name="defaultBankAccountNo"
            value={values.defaultBankAccountNo}
            onChange={onInputChange}
            readOnly={isReadonly}
            disabled={isDetailsDisabled && !isReadonly}
            maxLength={120}
            className={PartyManagementFieldClassName}
            placeholder="Enter party account number"
          />
        </Field>
      </div>
    </div>
  );
}
