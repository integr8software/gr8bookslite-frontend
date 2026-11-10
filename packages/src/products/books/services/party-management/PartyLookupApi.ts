import { partyMaintenanceControllerFindOptionsV1 } from "@gr8books/frontend/shared/generated/api/party-maintenance/party-maintenance";
import { PartyTypeOptions } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import type { PartyLookupOption, PartyLookupQuery } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";

type PartyLookupBackendItem = {
  id: string;
  code?: string;
  partyCode?: string;
  partyCodeNo: string;
  name: string;
  partyName?: string;
  tradeName?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  suffixName?: string;
  classification?: string;
  partyTypes?: string[];
  status?: string;
  contactPerson?: string;
  contactNo?: string;
  email?: string;
  tin?: string;
  cashAdvanceLimit?: string;
  cashAdvanceBalance?: string;
  liquidationTermId?: string;
  liquidationTermName?: string;
  liquidationTermPeriod?: number;
  liquidationTermDatemode?: string;
  defaultPurchaseInputVatTaxSourceKey?: string;
  defaultPurchaseEwtTaxSourceKey?: string;
  defaultPurchaseFwtTaxSourceKey?: string;
  defaultPurchaseWvatTaxSourceKey?: string;
  defaultSalesOutputVatTaxSourceKey?: string;
  defaultSalesCwtTaxSourceKey?: string;
  defaultSalesWvatTaxSourceKey?: string;
  defaultReceivableAccount?: string;
  customerAdvanceAccount?: string;
  defaultPayableAccount?: string;
  vendorAdvanceAccount?: string;
  employeeAdvanceAccount?: string;
  employeePayableAccount?: string;
  defaultResponsibilityCenterId?: string;
  defaultResponsibilityCenterName?: string;
  defaultPaymentTypeId?: string;
  defaultPaymentTypeName?: string;
  defaultBankAccountId?: string;
  defaultBank?: string;
  defaultBankAccountNo?: string;
  accountingAccounts?: {
    employeeAdvanceAccount?: {
      id?: string;
      accountCode?: string;
      accountTitle?: string;
    } | null;
  };
};

const CompletePartyLookupDetail = "complete";

export async function fetchPartyLookupOptions(query: PartyLookupQuery = { detail: CompletePartyLookupDetail }): Promise<PartyLookupOption[]> {
  const response = await partyMaintenanceControllerFindOptionsV1(query.partyType ?? "ALL", {
    detail: query.detail ?? CompletePartyLookupDetail,
    ...(query.partyTypes?.length ? { partyTypes: query.partyTypes.join(",") } : {}),
    ...(query.search ? { search: query.search } : {}),
  });

  return (response.parties ?? []).map(mapPartyToLookupOption);
}

export async function fetchVendorLookupOptions(query: Omit<PartyLookupQuery, "partyType"> = {}): Promise<PartyLookupOption[]> {
  return fetchPartyLookupOptions({ ...query, partyType: "VENDOR", detail: CompletePartyLookupDetail });
}

export async function fetchCustomerLookupOptions(query: Omit<PartyLookupQuery, "partyType"> = {}): Promise<PartyLookupOption[]> {
  return fetchPartyLookupOptions({ ...query, partyType: "CUSTOMER", detail: CompletePartyLookupDetail });
}

export async function fetchEmployeeLookupOptions(query: Omit<PartyLookupQuery, "partyType"> = {}): Promise<PartyLookupOption[]> {
  return fetchPartyLookupOptions({ ...query, partyType: "EMPLOYEE", detail: CompletePartyLookupDetail });
}

function formatPartyTypes(partyTypes?: string[] | string, classification?: string): string {
  if (Array.isArray(partyTypes) && partyTypes.length > 0) {
    return partyTypes.map(formatPartyTypeLabel).join(", ");
  }
  if (typeof partyTypes === "string" && partyTypes.trim()) {
    return partyTypes
      .split(",")
      .map(formatPartyTypeLabel)
      .filter(Boolean)
      .join(", ");
  }
  return classification ? formatPartyTypeLabel(classification) : "";
}

function formatPartyTypeLabel(value: string): string {
  const normalizedValue = value.trim();
  const matchingOption = PartyTypeOptions.find(
    (option) => option.toLowerCase() === normalizedValue.toLowerCase(),
  );

  if (matchingOption) {
    return matchingOption;
  }

  return normalizedValue
    .toLowerCase()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

function getPartyLookupCode(party: PartyLookupBackendItem): string {
  return (party.partyCodeNo || party.partyCode || party.code || "").trim();
}

function getPartyLookupDisplayName(party: PartyLookupBackendItem, partyCode: string): string {
  const individualName = [party.firstName, party.middleName, party.lastName, party.suffixName]
    .map((name) => name?.trim())
    .filter(Boolean)
    .join(" ");

  return (party.partyName?.trim() || individualName || party.name?.trim() || partyCode).trim();
}

function mapPartyToLookupOption(party: PartyLookupBackendItem): PartyLookupOption {
  const partyCode = getPartyLookupCode(party);
  const displayName = getPartyLookupDisplayName(party, partyCode);
  const partyTypes = formatPartyTypes(party.partyTypes, party.classification);

  return {
    ...party,
    name: displayName,
    label: partyCode,
    value: partyCode,
    description: partyTypes,
    status: mapPartyLookupStatus(party.status),
    partyId: party.id,
    partyCode,
    partyName: displayName,
    selectedDetails: partyCode,
  };
}

function mapPartyLookupStatus(status?: string): string | undefined {
  if (!status) {
    return undefined;
  }

  switch (status.toUpperCase()) {
    case "ACTIVE":
      return "Active";
    case "INACTIVE":
      return "Inactive";
    default:
      return status;
  }
}
