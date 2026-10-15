"use client";
import { getSingleSelectedValue } from "@/app/src/products/accounting/data/party-management/PartyInformationTabsData";
import { useBankAccountLookup } from "@/app/src/products/accounting/hooks/financial-maintenance/bank-masterfile/useBankAccountLookup";
import type { PartyBankInformationTabProps } from "@/app/src/products/accounting/types/party-management/PartyInformationTabsTypes";
import { Field } from "@/app/src/products/accounting/ui/party-management/forms/PartyInformationField";
import { AppAdvancedDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

export function PartyBankInformationTab({
  errors,
  isReadonly,
  paymentTypeOptions,
  values,
  canAddPaymentType,
  onAddPaymentType,
  onUpdateField,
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
        <Field label="Default Bank Account" error={errors.defaultBankAccountId}>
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
      </div>
    </div>
  );
}
