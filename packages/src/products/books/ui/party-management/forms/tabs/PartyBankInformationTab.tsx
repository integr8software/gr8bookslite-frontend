"use client";
import { getSingleSelectedValue } from "@gr8books/frontend/products/books/data/party-management/PartyInformationTabsData";
import { PartyManagementFieldClassName } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import type { PartyBankInformationTabProps } from "@gr8books/frontend/products/books/types/party-management/PartyInformationTabsTypes";
import { Field } from "@gr8books/frontend/products/books/ui/party-management/forms/PartyInformationField";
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
  const bankMasterfile = useBankMasterfileStore();
  const bankOptions = bankMasterfile.banks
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
              !isReadonly && bankMasterfile.permissions.canCreate && onAddBank
                ? { disabled: isDetailsDisabled, label: "Add Bank", onClick: onAddBank }
                : undefined
            }
            disabled={isDetailsDisabled}
            emptyMessage={bankMasterfile.isLoading ? "Loading banks..." : "No active banks found in Bank Masterfile."}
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
            className={PartyManagementFieldClassName}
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
            className={PartyManagementFieldClassName}
            placeholder={isReadonly ? "" : "Enter Party Bank Account Number"}
          />
        </Field>
      </div>
    </div>
  );
}
