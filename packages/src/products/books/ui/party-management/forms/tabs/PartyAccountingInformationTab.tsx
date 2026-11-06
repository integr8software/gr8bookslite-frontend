"use client";

import {
  PartyManagementFieldClassName,
  PartyPurchaseTypeOptions,
} from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import {
  createAccountAddAction,
  getSingleSelectedValue,
} from "@gr8books/frontend/products/books/data/party-management/PartyInformationTabsData";
import { mapPartyPurchaseTypesFromApi } from "@gr8books/frontend/products/books/data/party-management/PartyPurchaseTypeData";
import type {
  PartyAccountingFieldsProps,
  PartyAccountingInformationTabProps,
} from "@gr8books/frontend/products/books/types/party-management/PartyInformationTabsTypes";
import { Field } from "@gr8books/frontend/products/books/ui/party-management/forms/PartyInformationField";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";

export function PartyAccountingInformationTab({
  accountOptions,
  errors,
  termOptions,
  responsibilityCenterOptions,
  values,
  canAddAccountTitle,
  canAddDisbursementType,
  canAddTerm,
  canAddResponsibilityCenter,
  onAddAccountTitle,
  onAddDisbursementType,
  onAddTerm,
  onAddResponsibilityCenter,
  onUpdateField,
  onSelectTerm,
  onSelectLiquidationTerm,
  onSelectResponsibilityCenter,
  isDetailsDisabled,
  isReadonly,
}: PartyAccountingInformationTabProps) {
  return (
    <div className="grid gap-5">
      <AccountFields
        isReadonly={isReadonly}
        accountOptions={accountOptions}
        canAddAccountTitle={canAddAccountTitle}
        canAddDisbursementType={canAddDisbursementType}
        canAddResponsibilityCenter={canAddResponsibilityCenter}
        canAddTerm={canAddTerm}
        disabled={isDetailsDisabled}
        errors={errors}
        responsibilityCenterOptions={responsibilityCenterOptions}
        termOptions={termOptions}
        values={values}
        onAddAccountTitle={onAddAccountTitle}
        onAddDisbursementType={onAddDisbursementType}
        onAddResponsibilityCenter={onAddResponsibilityCenter}
        onAddTerm={onAddTerm}
        onSelectResponsibilityCenter={onSelectResponsibilityCenter}
        onSelectTerm={onSelectTerm}
        onSelectLiquidationTerm={onSelectLiquidationTerm}
        onUpdateField={onUpdateField}
      />
    </div>
  );
}

function AccountFields({
  isReadonly,
  accountOptions,
  canAddAccountTitle,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  canAddTerm,
  disabled,
  errors,
  responsibilityCenterOptions,
  termOptions,
  values,
  onAddAccountTitle,
  onAddDisbursementType,
  onAddResponsibilityCenter,
  onAddTerm,
  onSelectResponsibilityCenter,
  onSelectTerm,
  onSelectLiquidationTerm,
  onUpdateField,
}: PartyAccountingFieldsProps) {
  const isCustomer = values.partyTypes.includes("Customer");
  const isVendor = values.partyTypes.includes("Vendor");
  const isEmployee = values.partyTypes.includes("Employee");
  const isSinglePartyType = values.partyTypes.length === 1;
  const hasAccountingFields = isCustomer || isVendor || isEmployee;
  const isAccountingDisabled = disabled || !hasAccountingFields;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {isCustomer ? (
        <Field
          label="Default Receivable Account"
          error={errors.defaultReceivableAccount}
        >
          <ChartAccountDropdown
            addAction={createAccountAddAction(
              "defaultReceivableAccount",
              canAddAccountTitle,
              isAccountingDisabled,
              onAddAccountTitle,
            )}
            accounts={accountOptions.defaultReceivableAccount}
            disabled={isAccountingDisabled}
            valueField="id"
            value={values.defaultReceivableAccount}
            onChange={(value) =>
              onUpdateField("defaultReceivableAccount", value)
            }
          />
        </Field>
      ) : null}
      {isCustomer ? (
        <Field
          label={isSinglePartyType ? "Default Advance Account" : "Default Customer Advance Account"}
          error={errors.customerAdvanceAccount}
        >
          <ChartAccountDropdown
            addAction={createAccountAddAction(
              "customerAdvanceAccount",
              canAddAccountTitle,
              isAccountingDisabled,
              onAddAccountTitle,
            )}
            accounts={accountOptions.customerAdvanceAccount}
            disabled={isAccountingDisabled}
            valueField="id"
            value={values.customerAdvanceAccount}
            onChange={(value) => onUpdateField("customerAdvanceAccount", value)}
          />
        </Field>
      ) : null}
      {isVendor ? (
        <Field
          label="Default Payable Account"
          error={errors.defaultPayableAccount}
        >
          <ChartAccountDropdown
            addAction={createAccountAddAction(
              "defaultPayableAccount",
              canAddAccountTitle,
              isAccountingDisabled,
              onAddAccountTitle,
            )}
            accounts={accountOptions.defaultPayableAccount}
            disabled={isAccountingDisabled}
            valueField="id"
            value={values.defaultPayableAccount}
            onChange={(value) => onUpdateField("defaultPayableAccount", value)}
          />
        </Field>
      ) : null}
      {isVendor ? (
        <Field
          label={isSinglePartyType ? "Default Advance Account" : "Default Vendor Advance Account"}
          error={errors.vendorAdvanceAccount}
        >
          <ChartAccountDropdown
            addAction={createAccountAddAction(
              "vendorAdvanceAccount",
              canAddAccountTitle,
              isAccountingDisabled,
              onAddAccountTitle,
            )}
            accounts={accountOptions.vendorAdvanceAccount}
            disabled={isAccountingDisabled}
            valueField="id"
            value={values.vendorAdvanceAccount}
            onChange={(value) => onUpdateField("vendorAdvanceAccount", value)}
          />
        </Field>
      ) : null}
      {isVendor ? (
        <Field label="Purchase Type" error={errors.purchaseType}>
          <AppAdvancedDropdown
            id="party-purchase-type"
            disabled={isAccountingDisabled}
            emptyMessage="No matching purchase type found."
            isSearchable={false}
            options={PartyPurchaseTypeOptions.map((option) => ({
              name: option,
              value: option,
            }))}
            placeholder={isReadonly ? "" : "Select Purchase Type"}
            removeSelectionOnSelectedOptionClick
            selectionMode="multiple"
            showSelectionIndicator={false}
            showSelectionRemoveButton={false}
            value={values.purchaseType}
            onChange={(value) =>
              onUpdateField("purchaseType", mapPartyPurchaseTypesFromApi(value))
            }
          />
        </Field>
      ) : null}
      {isEmployee ? (
        <Field
          label="Default Employee Advance Account"
          required
          error={errors.employeeAdvanceAccount}
        >
          <ChartAccountDropdown
            addAction={canAddDisbursementType && onAddDisbursementType
              ? { disabled: isAccountingDisabled, label: "Add Disbursement Type", onClick: () => onAddDisbursementType("employeeAdvanceAccount") }
              : undefined}
            accounts={accountOptions.employeeAdvanceAccount}
            disabled={isAccountingDisabled}
            valueField="id"
            value={values.employeeAdvanceAccount}
            onChange={(value) => onUpdateField("employeeAdvanceAccount", value)}
          />
        </Field>
      ) : null}
      {isEmployee ? (
        <Field
          label="Default Employee Payable Account"
          required
          error={errors.employeePayableAccount}
        >
          <ChartAccountDropdown
            addAction={canAddDisbursementType && onAddDisbursementType
              ? { disabled: isAccountingDisabled, label: "Add Disbursement Type", onClick: () => onAddDisbursementType("employeePayableAccount") }
              : undefined}
            accounts={accountOptions.employeePayableAccount}
            disabled={isAccountingDisabled}
            valueField="id"
            value={values.employeePayableAccount}
            onChange={(value) => onUpdateField("employeePayableAccount", value)}
          />
        </Field>
      ) : null}

      <Field label="Payment Terms" error={errors.termId}>
        <AppAdvancedDropdown
          addAction={
            canAddTerm && onAddTerm
              ? {
                  disabled,
                  label: "Add Terms",
                  onClick: () => onAddTerm("termId"),
                }
              : undefined
          }
          disabled={disabled}
          emptyMessage="No Active Terms Found."
          options={termOptions}
          preserveOptionOrder
          placeholder={isReadonly ? "" : "Select Terms"}
          searchPlaceholder="Search Terms"
          value={values.termId}
          onChange={onSelectTerm}
        />
      </Field>
      {isEmployee ? (
        <Field label="Liquidation Terms" error={errors.liquidationTermId}>
          <AppAdvancedDropdown
            addAction={
              canAddTerm && onAddTerm
                ? {
                    disabled,
                    label: "Add Terms",
                    onClick: () => onAddTerm("liquidationTermId"),
                  }
                : undefined
            }
            disabled={disabled}
            emptyMessage="No Active Terms Found."
            options={termOptions}
            preserveOptionOrder
            placeholder={isReadonly ? "" : "Select Terms"}
            searchPlaceholder="Search Terms"
            value={values.liquidationTermId}
            onChange={onSelectLiquidationTerm}
          />
        </Field>
      ) : null}

      <Field
        label="Default Responsibility Center"
        error={errors.defaultResponsibilityCenterId}
      >
        <AppAdvancedDropdown
          addAction={
            canAddResponsibilityCenter && onAddResponsibilityCenter
              ? {
                  disabled,
                  label: "Add Responsibility Center",
                  onClick: onAddResponsibilityCenter,
                }
              : undefined
          }
          disabled={disabled}
          emptyMessage="No matching responsibility center found."
          options={responsibilityCenterOptions ?? []}
          placeholder={isReadonly ? "" : "Select Responsibility Center"}
          searchPlaceholder="Search Responsibility Center"
          value={values.defaultResponsibilityCenterId}
          onChange={
            onSelectResponsibilityCenter ??
            ((val) =>
              onUpdateField(
                "defaultResponsibilityCenterId",
                getSingleSelectedValue(val),
              ))
          }
        />
      </Field>
      {isEmployee ? (
        <Field label="Cash Advance Limit" error={errors.cashAdvanceLimit}>
          <MoneyNumberField
            name="cashAdvanceLimit"
            value={values.cashAdvanceLimit}
            onValueChange={(value) => onUpdateField("cashAdvanceLimit", value)}
            readOnly={disabled}
            className={`${PartyManagementFieldClassName} text-right tabular-nums`}
            placeholder={isReadonly ? "" : "0.00"}
          />
        </Field>
      ) : null}
    </div>
  );
}
