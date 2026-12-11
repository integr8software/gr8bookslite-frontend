"use client";
import { getSingleSelectedValue } from "@gr8books/frontend/products/books/data/parties/PartyInformationTabsData";
import { PartiesFieldClassName } from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import type { PartyBankInformationTabProps } from "@gr8books/frontend/products/books/types/parties/PartyInformationTabsTypes";
import { Field } from "@gr8books/frontend/products/books/ui/parties/forms/PartyInformationField";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

export function PartyBankInformationTab({
  errors,
  isReadonly,
  paymentTypeOptions,
  values,
  canAddPaymentType,
  onAddPaymentType,
  onAddBank,
  onUpdateField,
  onInputChange,
  onSelectPaymentType,
  isDetailsDisabled,
}: PartyBankInformationTabProps) {
  const bankAccounts = useBankAccountsStore();
  const bankOptions = bankAccounts.banks
    .filter((bank) => bank.status === "Active")
    .map((bank) => ({
      description: bank.accountTitle,
      label: bank.accountNumber,
      name: bank.branch ? `${bank.bankName} (${bank.branch})` : bank.bankName,
      value: bank.id,
    }));

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
            placeholder={isReadonly ? "" : "Select Payment Type"}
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
        <Field label="Default Company Bank Account" error={errors.defaultBankAccountId}>
          <AppAdvancedDropdown
            addAction={
              !isReadonly && bankAccounts.permissions.canCreate && onAddBank
                ? { disabled: isDetailsDisabled, label: "Add Bank", onClick: onAddBank }
                : undefined
            }
            disabled={isDetailsDisabled}
            emptyMessage={bankAccounts.isLoading ? "Loading banks..." : "No active banks found in Bank Accounts."}
            options={bankOptions}
            placeholder={isReadonly ? "" : "Select Bank Account"}
            readOnly={isReadonly}
            searchPlaceholder="Search Bank Account"
            value={values.defaultBankAccountId}
            onChange={(value) =>
              onUpdateField("defaultBankAccountId", getSingleSelectedValue(value))
            }
          />
        </Field>
        <Field label="Default Party Bank" error={errors.defaultBank}>
          <input
            name="defaultBank"
            value={values.defaultBank}
            onChange={onInputChange}
            readOnly={isReadonly}
            disabled={isDetailsDisabled && !isReadonly}
            maxLength={255}
            className={PartiesFieldClassName}
            placeholder={isReadonly ? "" : "Enter Party Bank"}
          />
        </Field>
        <Field label="Default Party Bank Account No." error={errors.defaultBankAccountNo}>
          <input
            name="defaultBankAccountNo"
            value={values.defaultBankAccountNo}
            onChange={onInputChange}
            readOnly={isReadonly}
            disabled={isDetailsDisabled && !isReadonly}
            maxLength={120}
            className={PartiesFieldClassName}
            placeholder={isReadonly ? "" : "Enter Party Bank Account Number"}
          />
        </Field>
      </div>
    </div>
  );
}
