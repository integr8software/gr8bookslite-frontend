"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import toast from "react-hot-toast";
import { Plus, Users, X } from "lucide-react";
import { DefaultPhilippineContactNumber, FormatPhilippineContactNumber } from "@gr8books/frontend/shared/data/contact/ContactData";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import {
  PartyDefaultNationality,
  PartyTypeOptions,
} from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import {
  PartyInformationInitialFormValues,
  applyPartyDefaultAccountingAccounts,
  clearAddressRolesForPartyTypes,
  createPartyInformationRecord,
  getPartyDefaultTaxTreatment,
  getPartyTypesFromSelection,
  getPartyDisplayName,
  normalizePartyTypesForClassification,
} from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import {
  type PartyDefaultAccountingAccountIds,
  usePartyManagementAccountOptions,
} from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagementAccountOptions";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { usePartyTaxDefaultOptions } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import type {
  PartyAddress,
  PartyInformationFormErrors,
  PartyInformationFormValues,
  PartyInformationRecord,
  PartyType,
} from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { PartyInformationDetailsFields } from "@gr8books/frontend/products/books/ui/party-management/forms/PartyInformationDetailsFields";
import {
  PartyInformationRequiredFieldsToastMessage,
  validatePartyInformationForm,
  validateTin,
} from "@gr8books/frontend/products/books/validations/party-management/PartyManagementValidation";
import type { AddressAutocompleteDetails, AddressAutocompleteItem } from "@gr8books/frontend/shared/types/address/AddressTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

type ProvinceDropdownOption = AppAdvancedDropdownOption & {
  regionCode?: string;
  regionName?: string;
};

type AppPartyDialogProps = {
  isOpen: boolean;
  suggestedPartyType?: PartyType;
  onClose: () => void;
  onSelect: (record: PartyInformationRecord) => void;
};

const MemberPartyType: PartyType = "Member";

const PartyTypeCardCopy: Record<PartyType, { description: string; title: string }> = {
  Vendor: {
    title: "Add Vendor",
    description: "Create a vendor party profile for supplier payments and purchasing workflows.",
  },
  Customer: {
    title: "Add Customer",
    description: "Create a customer party profile for billing, collections, and related transactions.",
  },
  Employee: {
    title: "Add Employee",
    description: "Create an employee party profile for reimbursements, payroll-linked entries, and advances.",
  },
  [MemberPartyType]: {
    title: "Add Member",
    description: "Create a member party profile with home address, identity, and tax details.",
  },
};

export function AppPartyDialog({ isOpen, suggestedPartyType = "Vendor", onClose, onSelect }: AppPartyDialogProps) {
  const records = usePartyManagementStore((state) => state.records);

  if (!isOpen) {
    return null;
  }

  return (
    <AppPartyDialogContent
      key={`${suggestedPartyType}-${records.length}`}
      records={records}
      suggestedPartyType={suggestedPartyType}
      onClose={onClose}
      onSelect={onSelect}
    />
  );
}

function AppPartyDialogContent({
  records,
  suggestedPartyType,
  onClose,
  onSelect,
}: {
  records: PartyInformationRecord[];
  suggestedPartyType: PartyType;
  onClose: () => void;
  onSelect: (record: PartyInformationRecord) => void;
}) {
  const addRecord = usePartyManagementStore((state) => state.addRecord);
  const partyAccountOptions = usePartyManagementAccountOptions();
  const termDropdown = useTermDropdownOptions();
  const [partyType, setPartyType] = useState<PartyType>(suggestedPartyType);
  const [values, setValues] = useState<PartyInformationFormValues>(() =>
    createDialogInitialValues(records, suggestedPartyType, partyAccountOptions.defaultAccounts),
  );
  const [errors, setErrors] = useState<PartyInformationFormErrors>({});
  const taxDefaults = usePartyTaxDefaultOptions();
  const isClassificationSelected = Boolean(values.classification);
  const canSave = isClassificationSelected && values.partyTypes.length > 0;
  const dialogCopy = PartyTypeCardCopy[partyType];
  const effectiveValues = useMemo(
    () => applyPartyDefaultAccountingAccounts(values, values.partyTypes, partyAccountOptions.defaultAccounts),
    [partyAccountOptions.defaultAccounts, values],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function updateField<TKey extends keyof PartyInformationFormValues>(field: TKey, value: PartyInformationFormValues[TKey]) {
    setValues((current) => {
      if (field === "classification") {
        const classification = value as PartyInformationFormValues["classification"];
        const partyTypes = normalizePartyTypesForClassification(current.partyTypes, classification);
        const accountingAccounts = applyPartyDefaultAccountingAccounts(current, partyTypes, partyAccountOptions.defaultAccounts);

        return {
          ...current,
          classification,
          partyTypes,
          partyName: "",
          tradeName: "",
          firstName: "",
          middleName: "",
          lastName: "",
          suffixName: "",
          honorific: "",
          gender: "",
          civilStatus: "",
          nationality: "",
          atcCode: "",
          defaultPurchaseInputVatTaxSourceKey: "",
          defaultPurchaseEwtTaxSourceKey: "",
          defaultPurchaseFwtTaxSourceKey: "",
          defaultPurchaseWvatTaxSourceKey: "",
          defaultSalesOutputVatTaxSourceKey: "",
          defaultSalesCwtTaxSourceKey: "",
          defaultSalesWvatTaxSourceKey: "",
          addresses: clearAddressRolesForPartyTypes(current.addresses, partyTypes, classification),
          defaultReceivableAccount: accountingAccounts.defaultReceivableAccount,
          customerAdvanceAccount: accountingAccounts.customerAdvanceAccount,
          defaultPayableAccount: accountingAccounts.defaultPayableAccount,
          vendorAdvanceAccount: accountingAccounts.vendorAdvanceAccount,
          employeeAdvanceAccount: accountingAccounts.employeeAdvanceAccount,
          employeePayableAccount: accountingAccounts.employeePayableAccount,
        };
      }

      return {
        ...current,
        [field]: value,
      };
    });
    setErrors((current) => ({
      ...current,
      [field]: field === "tin" && typeof value === "string" ? validateTin(value) : undefined,
    }));
  }

  function updateAddressField(field: keyof PartyAddress, value: string, addressId?: string) {
    if (!isClassificationSelected) {
      return;
    }

    setValues((current) => ({
      ...current,
      addresses: current.addresses.map((address) =>
        address.id === (addressId ?? current.activeAddressId) ? { ...address, [field]: value } : address,
      ),
    }));
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const field = event.target.name as keyof PartyInformationFormValues;
    const value =
      field === "tin"
        ? FormatTinNumber(event.target.value)
        : field === "contactNo"
          ? FormatPhilippineContactNumber(event.target.value)
          : event.target.value;

    updateField(field, value as never);
  }

  function handleAddressInputChange(event: ChangeEvent<HTMLInputElement>) {
    updateAddressField(event.target.name as keyof PartyAddress, event.target.value, event.currentTarget.dataset.addressId);
  }

  function copyAddress(sourceAddressId: string, targetAddressId: string) {
    if (!isClassificationSelected || sourceAddressId === targetAddressId) {
      return;
    }

    setValues((current) => ({
      ...current,
      addresses: copyAddressValues(current.addresses, sourceAddressId, targetAddressId),
    }));
    setErrors((current) => ({
      ...current,
      addressLine1: undefined,
      addressLine2: undefined,
      barangayCode: undefined,
      cityMunicipalityCode: undefined,
      provinceCode: undefined,
      regionCode: undefined,
    }));
  }

  function handlePartyTypesChange(value: string | string[]) {
    if (!isClassificationSelected) {
      return;
    }

    const nextPartyTypes = getPartyTypesFromSelection(Array.isArray(value) ? value[0] ?? "" : value);

    setValues((current) => {
      const accountingAccounts = applyPartyDefaultAccountingAccounts(current, nextPartyTypes, partyAccountOptions.defaultAccounts);

      return {
        ...current,
        partyTypes: nextPartyTypes,
        defaultTaxTreatment: getPartyDefaultTaxTreatment(current.partyTypes, nextPartyTypes, current.defaultTaxTreatment),
        nationality: nextPartyTypes.includes(MemberPartyType) && !current.nationality ? PartyDefaultNationality : current.nationality,
        addresses: clearAddressRolesForPartyTypes(current.addresses, nextPartyTypes, current.classification),
        defaultReceivableAccount: accountingAccounts.defaultReceivableAccount,
        customerAdvanceAccount: accountingAccounts.customerAdvanceAccount,
        defaultPayableAccount: accountingAccounts.defaultPayableAccount,
        vendorAdvanceAccount: accountingAccounts.vendorAdvanceAccount,
        employeeAdvanceAccount: accountingAccounts.employeeAdvanceAccount,
        employeePayableAccount: accountingAccounts.employeePayableAccount,
      };
    });
    setErrors((current) => ({ ...current, partyTypes: undefined }));
  }

  function selectProvince(value: string | string[], addressId?: string, selectedOption?: ProvinceDropdownOption) {
    const code = getSingleSelectedValue(value);
    const option = selectedOption;

    setValues((current) => ({
      ...current,
      addresses: current.addresses.map((address) =>
        address.id === (addressId ?? current.activeAddressId)
          ? {
              ...address,
              barangay: "",
              barangayCode: "",
              cityMunicipality: "",
              cityMunicipalityCode: "",
              province: option?.name ?? "",
              provinceCode: code,
              region: option?.regionName ?? "",
              regionCode: option?.regionCode ?? "",
            }
          : address,
      ),
    }));
    setErrors((current) => ({
      ...current,
      barangayCode: undefined,
      cityMunicipalityCode: undefined,
      provinceCode: undefined,
      regionCode: undefined,
    }));
  }

  function selectAutocompleteAddress(address: AddressAutocompleteItem, details?: AddressAutocompleteDetails, addressId?: string) {
    setValues((current) => ({
      ...current,
      addresses: current.addresses.map((currentAddress) =>
        currentAddress.id === (addressId ?? current.activeAddressId)
          ? {
              ...currentAddress,
              addressLine1: details?.addressLine1 ?? currentAddress.addressLine1,
              addressLine2: details?.addressLine2 ?? currentAddress.addressLine2,
              barangay: address.barangay.name,
              barangayCode: address.barangay.code,
              cityMunicipality: address.cityMunicipality.name,
              cityMunicipalityCode: address.cityMunicipality.code,
              province: address.province.name,
              provinceCode: address.province.code,
              region: address.region.name,
              regionCode: address.region.code,
            }
          : currentAddress,
      ),
    }));
    setErrors((current) => ({
      ...current,
      barangayCode: undefined,
      cityMunicipalityCode: undefined,
      provinceCode: undefined,
      regionCode: undefined,
    }));
  }

  function syncAutocompleteAddressDetails(details: AddressAutocompleteDetails, addressId?: string) {
    setValues((current) => ({
      ...current,
      addresses: current.addresses.map((currentAddress) =>
        currentAddress.id === (addressId ?? current.activeAddressId)
          ? {
              ...currentAddress,
              addressLine1: details.addressLine1 ?? currentAddress.addressLine1,
              addressLine2: details.addressLine2 ?? currentAddress.addressLine2,
            }
          : currentAddress,
      ),
    }));
  }

  function selectCityMunicipality(value: string | string[], addressId?: string, selectedOption?: AppAdvancedDropdownOption) {
    const code = getSingleSelectedValue(value);
    const option = selectedOption;

    setValues((current) => ({
      ...current,
      addresses: current.addresses.map((address) =>
        address.id === (addressId ?? current.activeAddressId)
          ? {
              ...address,
              barangay: "",
              barangayCode: "",
              cityMunicipality: option?.name ?? "",
              cityMunicipalityCode: code,
            }
          : address,
      ),
    }));
    setErrors((current) => ({
      ...current,
      barangayCode: undefined,
      cityMunicipalityCode: undefined,
    }));
  }

  function selectBarangay(value: string | string[], addressId?: string, selectedOption?: AppAdvancedDropdownOption) {
    const code = getSingleSelectedValue(value);
    const option = selectedOption;

    setValues((current) => ({
      ...current,
      addresses: current.addresses.map((address) =>
        address.id === (addressId ?? current.activeAddressId)
          ? {
              ...address,
              barangay: option?.name ?? "",
              barangayCode: code,
            }
          : address,
      ),
    }));
    setErrors((current) => ({ ...current, barangayCode: undefined }));
  }

  function handlePartyTypeChange(nextPartyType: PartyType) {
    const classification = nextPartyType === "Employee" || nextPartyType === MemberPartyType ? "Individual" : "Non-Individual";

    setPartyType(nextPartyType);
    setValues((current) => {
      const nextPartyTypes = [nextPartyType];
      const accountingAccounts = applyPartyDefaultAccountingAccounts(current, nextPartyTypes, partyAccountOptions.defaultAccounts);

      return {
        ...current,
        classification,
        partyTypes: nextPartyTypes,
        defaultTaxTreatment: getPartyDefaultTaxTreatment(current.partyTypes, nextPartyTypes, current.defaultTaxTreatment),
        partyName: "",
        tradeName: "",
        firstName: "",
        middleName: "",
        lastName: "",
        suffixName: "",
        honorific: "",
        gender: "",
        civilStatus: "",
        nationality: nextPartyType === MemberPartyType ? PartyDefaultNationality : "",
        atcCode: "",
        defaultPurchaseInputVatTaxSourceKey: "",
        defaultPurchaseEwtTaxSourceKey: "",
        defaultPurchaseFwtTaxSourceKey: "",
        defaultPurchaseWvatTaxSourceKey: "",
        defaultSalesOutputVatTaxSourceKey: "",
        defaultSalesCwtTaxSourceKey: "",
        defaultSalesWvatTaxSourceKey: "",
        addresses: clearAddressRolesForPartyTypes(current.addresses, nextPartyTypes, classification),
        defaultReceivableAccount: accountingAccounts.defaultReceivableAccount,
        customerAdvanceAccount: accountingAccounts.customerAdvanceAccount,
        defaultPayableAccount: accountingAccounts.defaultPayableAccount,
        vendorAdvanceAccount: accountingAccounts.vendorAdvanceAccount,
        employeeAdvanceAccount: accountingAccounts.employeeAdvanceAccount,
        employeePayableAccount: accountingAccounts.employeePayableAccount,
      };
    });
    setErrors((current) => ({ ...current, partyTypes: undefined }));
  }

  function selectLiquidationTerm(value: string | string[]) {
    const liquidationTermId = getSingleSelectedValue(value);
    const term = termDropdown.terms.find((item) => item.id === liquidationTermId);
    setValues((current) => ({ ...current, liquidationTermId, liquidationTermName: term?.name ?? "" }));
    setErrors((current) => ({ ...current, liquidationTermId: undefined }));
  }

  function selectTerm(value: string | string[]) {
    const termId = getSingleSelectedValue(value);
    const term = termDropdown.terms.find((currentTerm) => currentTerm.id === termId);

    setValues((current) => ({
      ...current,
      termId,
      termName: term?.name ?? "",
    }));
  }

  function handleSave() {
    const nextErrors = validatePartyInformationForm(effectiveValues);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error(PartyInformationRequiredFieldsToastMessage);
      return;
    }

    const nextRecord = createPartyInformationRecord(effectiveValues);

    addRecord(nextRecord);
    onSelect(nextRecord);
    onClose();
  }

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-80 flex items-center justify-center bg-slate-950/35 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="party-dialog-title"
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-7xl flex-col overflow-hidden rounded-lg border border-white/20 bg-white shadow-[0_28px_90px_rgba(33,39,56,0.28)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-darknavy/10 bg-white px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-skyblue">Party Name Setup</p>
            <h2 id="party-dialog-title" className="mt-1 text-2xl font-semibold text-darknavy">
              {dialogCopy.title}
            </h2>
            <p className="mt-1 text-sm text-darknavy/55">{dialogCopy.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-darknavy/60 transition hover:bg-skyblue/10 hover:text-darknavy"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-6">
          <div className="grid gap-5">
            <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-skyblue/12 text-skyblue">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-darknavy">Party type</p>
                  <p className="text-sm text-darknavy/55">Pick the profile type first, then complete the information below.</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {PartyTypeOptions.map((currentType) => (
                  <button
                    key={currentType}
                    type="button"
                    onClick={() => handlePartyTypeChange(currentType)}
                    className={`inline-flex items-center rounded-md border px-4 py-2 text-sm font-semibold transition ${
                      partyType === currentType
                        ? "theme-accent-contrast-text border-skyblue bg-skyblue"
                        : "border-darknavy/12 bg-white text-darknavy hover:border-skyblue/40 hover:bg-skyblue/8"
                    }`}
                  >
                    {currentType}
                  </button>
                ))}
              </div>
            </section>

            <PartyInformationDetailsFields
              accountOptions={partyAccountOptions.accountOptions}
              errors={errors}
              isClassificationSelected={isClassificationSelected}
              isReadonly={false}
              partyTypeOptions={[partyType]}
              taxDefaultOptions={taxDefaults.options}
              termOptions={termDropdown.options}
              values={effectiveValues}
              onAddressInputChange={handleAddressInputChange}
              onCopyAddress={copyAddress}
              onInputChange={handleInputChange}
              onPartyTypesChange={handlePartyTypesChange}
              onSelectAutocompleteAddress={selectAutocompleteAddress}
              onSyncAutocompleteAddressDetails={syncAutocompleteAddressDetails}
              onSelectBarangay={selectBarangay}
              onSelectCityMunicipality={selectCityMunicipality}
              onSelectProvince={selectProvince}
              onSelectLiquidationTerm={selectLiquidationTerm}
          onSelectTerm={selectTerm}
              onUpdateField={updateField}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-darknavy/10 bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center rounded-md bg-rose-500 px-4 text-sm font-semibold text-white transition hover:bg-rose-600"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="theme-accent-contrast-text inline-flex h-11 items-center justify-center gap-2 rounded-md bg-skyblue px-5 text-sm font-semibold transition hover:bg-skyblue/85 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Save Party Information
          </button>
        </div>
      </section>
    </div>
  );
}

function createDialogInitialValues(
  records: PartyInformationRecord[],
  partyType: PartyType,
  defaultAccounts: PartyDefaultAccountingAccountIds,
): PartyInformationFormValues {
  const isIndividual = partyType === "Employee" || partyType === MemberPartyType;
  const classification = isIndividual ? "Individual" : "Non-Individual";

  return {
    ...applyPartyDefaultAccountingAccounts(PartyInformationInitialFormValues, [partyType], defaultAccounts),
    classification,
    addresses: clearAddressRolesForPartyTypes(PartyInformationInitialFormValues.addresses, [partyType], classification),
    contactNo: DefaultPhilippineContactNumber,
    nationality: partyType === MemberPartyType ? PartyDefaultNationality : "",
    partyCodeNo: createNextPartyCode(records),
    partyTypes: [partyType],
    defaultTaxTreatment: getPartyDefaultTaxTreatment([], [partyType], PartyInformationInitialFormValues.defaultTaxTreatment),
  };
}

function createNextPartyCode(records: PartyInformationRecord[]) {
  const nextNumber = records.length + 1;

  return `PM${nextNumber.toString().padStart(6, "0")}`;
}

function copyAddressValues(addresses: PartyAddress[], sourceAddressId: string, targetAddressId: string) {
  const sourceAddress = addresses.find((address) => address.id === sourceAddressId);

  if (!sourceAddress) {
    return addresses;
  }

  return addresses.map((address) => {
    if (address.id !== targetAddressId) {
      return address;
    }

    return {
      ...address,
      addressLine1: sourceAddress.addressLine1,
      addressLine2: sourceAddress.addressLine2,
      barangay: sourceAddress.barangay,
      barangayCode: sourceAddress.barangayCode,
      cityMunicipality: sourceAddress.cityMunicipality,
      cityMunicipalityCode: sourceAddress.cityMunicipalityCode,
      isForeign: sourceAddress.isForeign,
      province: sourceAddress.province,
      provinceCode: sourceAddress.provinceCode,
      region: sourceAddress.region,
      regionCode: sourceAddress.regionCode,
    };
  });
}

function getSingleSelectedValue(value: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}

export function mapPartyRecordToPartyValue(record: PartyInformationRecord) {
  return {
    partyCode: record.partyCodeNo,
    partyName: getPartyDisplayName(record),
  };
}
