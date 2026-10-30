"use client";

import { useState, type ChangeEvent } from "react";
import { PartyDefaultTaxTreatmentOptions, PartyManagementFieldClassName } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import {
  getSingleSelectedValue,
  getTaxDefaultEmptyMessage,
  getTaxDefaultLoadState,
} from "@gr8books/frontend/products/books/data/party-management/PartyInformationTabsData";
import type {
  PartyTaxDefaultFieldProps,
  PartyTaxDefaultGroupProps,
  PartyTaxInformationTabProps,
} from "@gr8books/frontend/products/books/types/party-management/PartyInformationTabsTypes";
import { Field } from "@gr8books/frontend/products/books/ui/party-management/forms/PartyInformationField";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { validateTin } from "@gr8books/frontend/products/books/validations/party-management/PartyManagementValidation";
import { useTinInput } from "@gr8books/frontend/shared/hooks/useTinInput";

export function PartyTaxInformationTab({
  errors,
  isReadonly,
  taxDefaultOptionsError,
  taxDefaultOptionsLoading,
  taxDefaultOptions,
  values,
  onUpdateField,
  isDetailsDisabled,
  showWithholdingDefaults,
}: PartyTaxInformationTabProps) {
  const [isTouched, setIsTouched] = useState(false);
  const tinInput = useTinInput(values.tin, (value) => onUpdateField("tin", value));
  const activeTinError =
    isTouched || Boolean(errors.tin)
      ? validateTin(values.tin)
      : errors.tin;

  function handleTinChange(event: ChangeEvent<HTMLInputElement>) {
    setIsTouched(true);
    tinInput.onChange(event);
  }

  function handleTinBlur() {
    setIsTouched(true);
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Tax Identification Number (TIN)" error={activeTinError}>
          <input
            name="tin"
            inputMode="numeric"
            maxLength={18}
            value={tinInput.value}
            onChange={handleTinChange}
            onBlur={handleTinBlur}
            readOnly={isReadonly}
            disabled={isDetailsDisabled && !isReadonly}
            className={PartyManagementFieldClassName}
            placeholder="123-456-789-00000"
          />
        </Field>
      </div>
      {values.partyTypes.includes("Vendor") ? <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Default EWT Treatment" error={errors.defaultTaxTreatment}>
          <AppAdvancedDropdown
            disabled={isReadonly || isDetailsDisabled}
            isSearchable={false}
            options={PartyDefaultTaxTreatmentOptions.map((treatment) => ({ name: treatment === "Top Up" ? "Gross Up" : treatment, value: treatment }))}
            placeholder="Select EWT Treatment"
            value={values.defaultTaxTreatment === "None" ? "" : values.defaultTaxTreatment}
            onChange={(nextValue) =>
              onUpdateField(
                "defaultTaxTreatment",
                PartyDefaultTaxTreatmentOptions.find((treatment) => treatment === getSingleSelectedValue(nextValue)) ?? "None",
              )
            }
          />
        </Field>
      </div> : null}
      {values.partyTypes.includes("Vendor") ? (
        <TaxDefaultGroup title="Purchase Tax Defaults">
          <TaxDefaultField
            disabled={isDetailsDisabled}
            error={errors.defaultPurchaseInputVatTaxSourceKey}
            field="defaultPurchaseInputVatTaxSourceKey"
            label="Input VAT"
            loadState={getTaxDefaultLoadState(
              taxDefaultOptionsLoading,
              taxDefaultOptionsError,
            )}
            options={taxDefaultOptions.defaultPurchaseInputVatTaxSourceKey ?? []}
            value={values.defaultPurchaseInputVatTaxSourceKey}
            onUpdateField={onUpdateField}
          />
          <TaxDefaultField
            disabled={isDetailsDisabled}
            error={errors.defaultPurchaseEwtTaxSourceKey}
            field="defaultPurchaseEwtTaxSourceKey"
            label="Expanded Withholding Tax"
            loadState={getTaxDefaultLoadState(
              taxDefaultOptionsLoading,
              taxDefaultOptionsError,
            )}
            options={taxDefaultOptions.defaultPurchaseEwtTaxSourceKey ?? []}
            value={values.defaultPurchaseEwtTaxSourceKey}
            onUpdateField={onUpdateField}
          />
          {showWithholdingDefaults ? (
            <>
              <TaxDefaultField
                disabled={isDetailsDisabled}
                error={errors.defaultPurchaseFwtTaxSourceKey}
                field="defaultPurchaseFwtTaxSourceKey"
                label="Final Withholding Tax"
                loadState={getTaxDefaultLoadState(
                  taxDefaultOptionsLoading,
                  taxDefaultOptionsError,
                )}
                options={taxDefaultOptions.defaultPurchaseFwtTaxSourceKey ?? []}
                value={values.defaultPurchaseFwtTaxSourceKey}
                onUpdateField={onUpdateField}
              />
              <TaxDefaultField
                disabled={isDetailsDisabled}
                error={errors.defaultPurchaseWvatTaxSourceKey}
                field="defaultPurchaseWvatTaxSourceKey"
                label="VAT Withholding"
                loadState={getTaxDefaultLoadState(
                  taxDefaultOptionsLoading,
                  taxDefaultOptionsError,
                )}
                options={
                  taxDefaultOptions.defaultPurchaseWvatTaxSourceKey ?? []
                }
                value={values.defaultPurchaseWvatTaxSourceKey}
                onUpdateField={onUpdateField}
              />
            </>
          ) : null}
        </TaxDefaultGroup>
      ) : null}
      {values.partyTypes.includes("Customer") ? (
        <TaxDefaultGroup title="Sales Tax Defaults">
          <TaxDefaultField
            disabled={isDetailsDisabled}
            error={errors.defaultSalesOutputVatTaxSourceKey}
            field="defaultSalesOutputVatTaxSourceKey"
            label="Output VAT"
            loadState={getTaxDefaultLoadState(
              taxDefaultOptionsLoading,
              taxDefaultOptionsError,
            )}
            options={taxDefaultOptions.defaultSalesOutputVatTaxSourceKey ?? []}
            value={values.defaultSalesOutputVatTaxSourceKey}
            onUpdateField={onUpdateField}
          />
          <TaxDefaultField
            disabled={isDetailsDisabled}
            error={errors.defaultSalesCwtTaxSourceKey}
            field="defaultSalesCwtTaxSourceKey"
            label="Creditable Withholding Tax"
            loadState={getTaxDefaultLoadState(
              taxDefaultOptionsLoading,
              taxDefaultOptionsError,
            )}
            options={taxDefaultOptions.defaultSalesCwtTaxSourceKey ?? []}
            value={values.defaultSalesCwtTaxSourceKey}
            onUpdateField={onUpdateField}
          />
          {showWithholdingDefaults ? (
            <TaxDefaultField
              disabled={isDetailsDisabled}
              error={errors.defaultSalesWvatTaxSourceKey}
              field="defaultSalesWvatTaxSourceKey"
              label="VAT Withholding"
              loadState={getTaxDefaultLoadState(
                taxDefaultOptionsLoading,
                taxDefaultOptionsError,
              )}
              options={taxDefaultOptions.defaultSalesWvatTaxSourceKey ?? []}
              value={values.defaultSalesWvatTaxSourceKey}
              onUpdateField={onUpdateField}
            />
          ) : null}
        </TaxDefaultGroup>
      ) : null}
    </div>
  );
}

function TaxDefaultField({
  disabled,
  error,
  field,
  label,
  loadState,
  options,
  value,
  onUpdateField,
}: PartyTaxDefaultFieldProps) {
  const showOptionViewToggle = ![
    "defaultPurchaseInputVatTaxSourceKey",
    "defaultSalesOutputVatTaxSourceKey",
  ].includes(field);

  return (
    <Field label={label} error={error}>
      <AppAdvancedDropdown
        disabled={disabled}
        emptyMessage={getTaxDefaultEmptyMessage(loadState)}
        optionViewToggle={showOptionViewToggle}
        options={options}
        placeholder={`Select ${label}`}
        searchPlaceholder="Search tax name, code, rate, or description"
        value={value}
        onChange={(nextValue) =>
          onUpdateField(field, getSingleSelectedValue(nextValue))
        }
      />
    </Field>
  );
}

function TaxDefaultGroup({ children, title }: PartyTaxDefaultGroupProps) {
  return (
    <div className="grid gap-3">
      <h3 className="text-sm font-semibold text-darknavy">{title}</h3>
      <div className="grid gap-4 lg:grid-cols-2">{children}</div>
    </div>
  );
}
