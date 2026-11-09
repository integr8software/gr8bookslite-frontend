"use client";
import { PartyInformationTabOrder } from "@gr8books/frontend/products/books/constants/party-management/PartyInformationTabsConstants";
import {
  PartyEntityTypeOptions,
  PartyHonorificOptions,
  PartyVendorCustomerType,
} from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { countErrors } from "@gr8books/frontend/products/books/data/party-management/PartyInformationTabsData";
import { getPartyTypeSelectionValue, isPartyEntityTypeWithholdingDefaultEnabled } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import type {
  PartyInformationDetailsFieldsProps,
  PartyInformationTabId,
} from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { useEffect, useMemo, useRef, useState } from "react";

export function usePartyInformationTabs({
  accountOptions,
  errors,
  isClassificationSelected,
  isPartyCodeReadonly = false,
  isReadonly,
  partyTypeOptions,
  taxDefaultOptionsError = false,
  taxDefaultOptionsLoading = false,
  taxDefaultOptions,
  termOptions,
  responsibilityCenterOptions,
  paymentTypeOptions,
  values,
  syncedAddressSources,
  canAddAccountTitle,
  canAddDisbursementType,
  canAddTerm,
  canAddResponsibilityCenter,
  canAddPaymentType,
  onAddBank,
  onAddAccountTitle,
  onAddDisbursementType,
  onAddTerm,
  onAddResponsibilityCenter,
  onAddPaymentType,
  onAddressInputChange,
  onCopyAddress,
  onInputChange,
  onPartyTypesChange,
  onSelectBarangay,
  onSelectAutocompleteAddress,
  onSyncAutocompleteAddressDetails,
  onSelectCityMunicipality,
  onSelectProvince,
  onUpdateField,
  onSelectTerm,
  onSelectLiquidationTerm,
  onSelectResponsibilityCenter,
  onSelectPaymentType,
}: PartyInformationDetailsFieldsProps) {
  const [activeTab, setActiveTab] =
    useState<PartyInformationTabId>("basic-information");
  const isPartyTypeSelected = values.partyTypes.length > 0;
  const isDetailsDisabled =
    isReadonly || !isClassificationSelected || !isPartyTypeSelected;
  const showBusinessNameFields = values.classification !== "Individual";
  const showPersonalInfoFields =
    values.partyTypes.includes("Employee") ||
    values.partyTypes.includes("Member");
  const showMemberRegistrationDate = values.partyTypes.includes("Member");
  const isMember = values.partyTypes.includes("Member");
  const showPartyEntityTypeField =
    values.classification === "Non-Individual" && isPartyTypeSelected;
  const showWithholdingDefaults = isPartyEntityTypeWithholdingDefaultEnabled(
    values.partyEntityType,
  );
  const visiblePartyTypeOptions =
    values.classification === "Non-Individual"
      ? partyTypeOptions.filter(
          (type) => type !== "Employee" && type !== "Member",
        )
      : partyTypeOptions;
  const partyTypeSelectOptions: AppAdvancedDropdownOption[] = visiblePartyTypeOptions.flatMap((type) => [
    { name: type, value: type },
    ...(type === "Customer" ? [{ name: PartyVendorCustomerType, value: PartyVendorCustomerType }] : []),
  ]);
  const selectedPartyType = getPartyTypeSelectionValue(values.partyTypes);
  if (selectedPartyType && !partyTypeSelectOptions.some((option) => option.value === selectedPartyType)) {
    partyTypeSelectOptions.push({ name: `${selectedPartyType} (existing combination)`, value: selectedPartyType, disabled: true });
  }
  const partyEntityTypeSelectOptions = [...PartyEntityTypeOptions]
    .filter((option) => option.classificationScope === values.classification)
    .sort(
      (leftOption, rightOption) => leftOption.sortOrder - rightOption.sortOrder,
    )
    .map((option) => ({
      description: option.description,
      name: option.name,
      value: option.name,
    }));
  const honorificOptions = PartyHonorificOptions.map((honorific) => ({
    description: "description" in honorific ? honorific.description : undefined,
    name: honorific.name,
    value: honorific.name,
  }));
  const basicErrorCount = countErrors(errors, [
    "partyCodeNo",
    "classification",
    "partyEntityType",
    "partyTypes",
    "status",
    "partyName",
    "firstName",
    "lastName",
    "gender",
    "civilStatus",
    "nationality",
    "memberRegistrationDate",
  ]);
  const contactErrorCount = countErrors(errors, [
    "contactPerson",
    "email",
    "contactNo",
    "landline",
    "addresses",
    "addressFields",
    "addressLine1",
    "addressLine2",
    "regionCode",
    "provinceCode",
    "cityMunicipalityCode",
    "barangayCode",
  ]);
  const bankErrorCount = countErrors(errors, [
    "defaultPaymentTypeId",
    "defaultBankAccountId",
    "defaultBank",
    "defaultBankAccountNo",
  ]);
  const taxErrorCount = countErrors(errors, [
    "tin",
    "defaultTaxTreatment",
    "defaultPurchaseInputVatTaxSourceKey",
    "defaultPurchaseEwtTaxSourceKey",
    "defaultPurchaseFwtTaxSourceKey",
    "defaultPurchaseWvatTaxSourceKey",
    "defaultSalesOutputVatTaxSourceKey",
    "defaultSalesCwtTaxSourceKey",
    "defaultSalesWvatTaxSourceKey",
  ]);
  const accountingErrorCount = countErrors(errors, [
    "termId",
    "liquidationTermId",
    "defaultResponsibilityCenterId",
    "defaultReceivableAccount",
    "customerAdvanceAccount",
    "defaultPayableAccount",
    "vendorAdvanceAccount",
    "employeeAdvanceAccount",
    "employeePayableAccount",
    "cashAdvanceLimit",
    "purchaseType",
  ]);
  const tabErrorCounts = useMemo(
    () =>
      ({
        "basic-information": basicErrorCount,
        "contact-information": contactErrorCount,
        "bank-information": bankErrorCount,
        "tax-information": taxErrorCount,
        "accounting-information": accountingErrorCount,
      }) satisfies Record<PartyInformationTabId, number>,
    [
      accountingErrorCount,
      bankErrorCount,
      basicErrorCount,
      contactErrorCount,
      taxErrorCount,
    ],
  );
  const totalErrorCount =
    basicErrorCount +
    contactErrorCount +
    bankErrorCount +
    taxErrorCount +
    accountingErrorCount;
  const previousTotalErrorCountRef = useRef(totalErrorCount);
  useEffect(() => {
    if (previousTotalErrorCountRef.current === 0 && totalErrorCount > 0) {
      const firstTabWithErrors = PartyInformationTabOrder.find(
        (tabId) => tabErrorCounts[tabId] > 0,
      );

      if (firstTabWithErrors) {
        queueMicrotask(() => setActiveTab(firstTabWithErrors));
      }
    }

    previousTotalErrorCountRef.current = totalErrorCount;
  }, [tabErrorCounts, totalErrorCount]);
  return {
    errors,
    isClassificationSelected,
    isPartyCodeReadonly,
    isReadonly,
    values,
    onInputChange,
    onPartyTypesChange,
    onUpdateField,
    isDetailsDisabled,
    showBusinessNameFields,
    showPersonalInfoFields,
    showMemberRegistrationDate,
    isMember,
    showPartyEntityTypeField,
    partyTypeSelectOptions,
    partyEntityTypeSelectOptions,
    honorificOptions,
    syncedAddressSources,
    onAddressInputChange,
    onCopyAddress,
    onSelectBarangay,
    onSelectAutocompleteAddress,
    onSyncAutocompleteAddressDetails,
    onSelectCityMunicipality,
    onSelectProvince,
    paymentTypeOptions,
    canAddPaymentType,
    onAddBank,
    onAddPaymentType,
    onSelectPaymentType,
    taxDefaultOptionsError,
    taxDefaultOptionsLoading,
    taxDefaultOptions,
    showWithholdingDefaults,
    accountOptions,
    termOptions,
    responsibilityCenterOptions,
    canAddAccountTitle,
    canAddDisbursementType,
    canAddTerm,
    canAddResponsibilityCenter,
    onAddAccountTitle,
    onAddDisbursementType,
    onAddTerm,
    onAddResponsibilityCenter,
    onSelectTerm,
    onSelectLiquidationTerm,
    onSelectResponsibilityCenter,
    basicErrorCount,
    contactErrorCount,
    bankErrorCount,
    taxErrorCount,
    accountingErrorCount,
    activeTab,
    setActiveTab,
  };
}
