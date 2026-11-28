import type { FundMaintenanceResponseDtoClassification, FundMaintenanceResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type FundClassification = FundMaintenanceResponseDtoClassification;
export type FundStatus = FundMaintenanceResponseDtoStatus;

/** Editable fund values. Ids are what the API saves; codes and names keep the dropdowns showing a saved choice. */
export type FundDraft = {
  classification: FundClassification;
  fundName: string;
  custodianPartyId: string;
  custodianName: string;
  responsibilityCenterId: string;
  responsibilityCenterName: string;
  responsibilityCenterOverridden?: boolean;
  fundAccountId: string;
  fundAccountCode: string;
  fundAccountTitle: string;
  currencyCode: string;
  remarks: string;
};

export type FundCustodianChoice = {
  partyId: string;
  name: string;
  defaultResponsibilityCenterId?: string | null;
  defaultResponsibilityCenterName?: string | null;
};
