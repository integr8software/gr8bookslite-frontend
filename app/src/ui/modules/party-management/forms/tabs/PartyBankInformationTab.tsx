"use client";
import { PartyManagementFieldClassName } from "@/app/src/constants/modules/party-management/PartyManagementConstants";
import { getSingleSelectedValue } from "@/app/src/data/modules/party-management/PartyInformationTabsData";
import { useBankAccountLookup } from "@/app/src/hooks/modules/financial-maintenance/bank-masterfile/useBankAccountLookup";
import type { PartyBankInformationTabProps } from "@/app/src/types/modules/party-management/PartyInformationTabsTypes";
import { Field } from "@/app/src/ui/modules/party-management/forms/PartyInformationField";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { useMemo } from "react";

export function PartyBankInformationTab({
  errors,
  isReadonly,
  paymentTypeOptions,
  values,
  canAddPaymentType,
  onAddPaymentType,
  onInputChange,
  onUpdateField,
  onSelectPaymentType,
  isDetailsDisabled,
}: PartyBankInformationTabProps) {
  const bankLookup = useBankAccountLookup({ includeInactive: true });
  const bankOptions = useMemo(() => {
    const options = new Map<string, { name: string; value: string }>();

    for (const bank of bankLookup.data ?? []) {
      const bankName = bank.bankName.trim();
      const normalizedBankName = bankName.toLocaleLowerCase();

      if (bankName && !options.has(normalizedBankName)) {
        options.set(normalizedBankName, { name: bankName, value: bankName });
      }
    }

    return Array.from(options.values());
  }, [bankLookup.data]);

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
        <Field label="Default Bank" error={errors.defaultBank}>
          <AppAdvancedDropdown
            disabled={isDetailsDisabled}
            emptyMessage={
              bankLookup.isLoading
                ? "Loading banks..."
                : bankLookup.isError
                  ? "Unable to load banks. Check your session and try again."
                  : "No banks found in Bank Masterfile."
            }
            options={bankOptions}
            placeholder="--Select Bank--"
            readOnly={isReadonly}
            searchPlaceholder="Search Bank"
            value={values.defaultBank}
            onChange={(value) =>
              onUpdateField("defaultBank", getSingleSelectedValue(value))
            }
          />
        </Field>
        <Field
          label="Default Bank Account No."
          error={errors.defaultBankAccountNo}
        >
          <input
            name="defaultBankAccountNo"
            value={values.defaultBankAccountNo}
            onChange={onInputChange}
            readOnly={isReadonly}
            disabled={isDetailsDisabled}
            className={PartyManagementFieldClassName}
            placeholder="Enter Bank Account No."
          />
        </Field>
      </div>
    </div>
  );
}
