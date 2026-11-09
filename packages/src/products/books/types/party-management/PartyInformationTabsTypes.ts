import type { usePartyInformationTabs } from "@gr8books/frontend/products/books/hooks/party-management/usePartyInformationTabs";
import type {
  PartyAccountingAccountOptions,
  PartyInformationDetailsFieldsProps,
  PartyInformationFieldUpdateHandler,
  PartyInformationFormErrors,
  PartyInformationFormValues,
} from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { PartyTaxDefaultClassificationKey } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import { type ReactNode } from "react";

export type TaxDefaultLoadState = "error" | "loading" | "ready";

export type PartyInformationFieldProps = {
  children: ReactNode;
  error?: string;
  label: string;
  required?: boolean;
};

export type PartyInformationStatusFieldProps = {
  error?: string;
  isReadonly: boolean;
  value: PartyInformationFormValues["status"];
  onValueChange: (value: PartyInformationFormValues["status"]) => void;
};

export type PartyTaxDefaultFieldProps = {
  disabled: boolean;
  isReadonly: boolean;
  error?: string;
  field: PartyTaxDefaultClassificationKey;
  label: string;
  loadState: TaxDefaultLoadState;
  options: PartyInformationDetailsFieldsProps["taxDefaultOptions"][PartyTaxDefaultClassificationKey];
  value: string;
  onUpdateField: PartyInformationFieldUpdateHandler;
};

export type PartyTaxDefaultGroupProps = { children: ReactNode; title: string };

export type PartyAccountingFieldsProps = {
  isReadonly: boolean;
  accountOptions: PartyAccountingAccountOptions;
  canAddAccountTitle?: boolean;
  canAddDisbursementType?: boolean;
  canAddResponsibilityCenter?: boolean;
  canAddTerm?: boolean;
  disabled: boolean;
  errors: PartyInformationFormErrors;
  responsibilityCenterOptions?: AppAdvancedDropdownOption[];
  termOptions: PartyInformationDetailsFieldsProps["termOptions"];
  values: PartyInformationFormValues;
  onAddAccountTitle?: PartyInformationDetailsFieldsProps["onAddAccountTitle"];
  onAddDisbursementType?: PartyInformationDetailsFieldsProps["onAddDisbursementType"];
  onAddResponsibilityCenter?: PartyInformationDetailsFieldsProps["onAddResponsibilityCenter"];
  onAddTerm?: PartyInformationDetailsFieldsProps["onAddTerm"];
  onSelectResponsibilityCenter?: PartyInformationDetailsFieldsProps["onSelectResponsibilityCenter"];
  onSelectTerm: PartyInformationDetailsFieldsProps["onSelectTerm"];
  onSelectLiquidationTerm: PartyInformationDetailsFieldsProps["onSelectLiquidationTerm"];
  onUpdateField: PartyInformationFieldUpdateHandler;
};

export type PartyTabCommonProps = Pick<
  ReturnType<typeof usePartyInformationTabs>,
  "errors" | "isDetailsDisabled" | "onUpdateField" | "values"
>;

export type PartyBasicInformationTabProps = PartyTabCommonProps &
  Pick<
    ReturnType<typeof usePartyInformationTabs>,
    | "isClassificationSelected"
    | "isPartyCodeReadonly"
    | "isReadonly"
    | "onInputChange"
    | "onPartyTypesChange"
    | "showBusinessNameFields"
    | "showPersonalInfoFields"
    | "showMemberRegistrationDate"
    | "isMember"
    | "showPartyEntityTypeField"
    | "partyTypeSelectOptions"
    | "partyEntityTypeSelectOptions"
    | "honorificOptions"
  >;

export type PartyContactInformationTabProps = PartyTabCommonProps &
  Pick<
    ReturnType<typeof usePartyInformationTabs>,
    | "isReadonly"
    | "syncedAddressSources"
    | "onAddressInputChange"
    | "onCopyAddress"
    | "onInputChange"
    | "onSelectBarangay"
    | "onSelectAutocompleteAddress"
    | "onSyncAutocompleteAddressDetails"
    | "onSelectCityMunicipality"
    | "onSelectProvince"
  >;

export type PartyBankInformationTabProps = PartyTabCommonProps &
  Pick<
    ReturnType<typeof usePartyInformationTabs>,
    | "isReadonly"
    | "paymentTypeOptions"
    | "canAddPaymentType"
    | "onAddPaymentType"
    | "onAddBank"
    | "onInputChange"
    | "onSelectPaymentType"
  >;

export type PartyTaxInformationTabProps = PartyTabCommonProps &
  Pick<
    ReturnType<typeof usePartyInformationTabs>,
    | "isReadonly"
    | "taxDefaultOptionsError"
    | "taxDefaultOptionsLoading"
    | "taxDefaultOptions"
    | "onInputChange"
    | "showWithholdingDefaults"
  >;

export type PartyAccountingInformationTabProps = PartyTabCommonProps &
  Pick<
    ReturnType<typeof usePartyInformationTabs>,
    | "isReadonly"
    | "accountOptions"
    | "termOptions"
    | "responsibilityCenterOptions"
    | "canAddAccountTitle"
    | "canAddDisbursementType"
    | "canAddTerm"
    | "canAddResponsibilityCenter"
    | "onAddAccountTitle"
    | "onAddDisbursementType"
    | "onAddTerm"
    | "onAddResponsibilityCenter"
    | "onSelectTerm"
    | "onSelectLiquidationTerm"
    | "onSelectResponsibilityCenter"
  >;
