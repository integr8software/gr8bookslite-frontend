import { PartyAccountingAccountFieldLabels } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import type { TaxDefaultLoadState } from "@gr8books/frontend/products/books/types/party-management/PartyInformationTabsTypes";
import type {
  PartyAccountingAccountField,
  PartyInformationDetailsFieldsProps,
  PartyInformationFormErrors,
} from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";

export function getTaxDefaultLoadState(
  isLoading: boolean,
  isError: boolean,
): TaxDefaultLoadState {
  if (isLoading) {
    return "loading";
  }

  if (isError) {
    return "error";
  }

  return "ready";
}

export function getTaxDefaultEmptyMessage(loadState: TaxDefaultLoadState) {
  if (loadState === "loading") {
    return "Loading tax records...";
  }

  if (loadState === "error") {
    return "Unable to load tax records. Check your session and try again.";
  }

  return "No matching tax records found.";
}

export function createAccountAddAction(
  field: PartyAccountingAccountField,
  canAddAccountTitle?: boolean,
  disabled?: boolean,
  onAddAccountTitle?: PartyInformationDetailsFieldsProps["onAddAccountTitle"],
) {
  return canAddAccountTitle && onAddAccountTitle
    ? {
        disabled,
        label: `Add ${PartyAccountingAccountFieldLabels[field]} Title`,
        onClick: () => onAddAccountTitle(field),
      }
    : undefined;
}

export function countErrors(
  errors: PartyInformationFormErrors,
  fields: Array<keyof PartyInformationFormErrors>,
) {
  return fields.reduce((count, field) =>
    count + (field === "addressFields"
      ? Object.keys(errors.addressFields ?? {}).length
      : Number(Boolean(errors[field]))), 0);
}

export function getSingleSelectedValue(value: string | string[]) {
  return Array.isArray(value) ? (value[0] ?? "") : value;
}
