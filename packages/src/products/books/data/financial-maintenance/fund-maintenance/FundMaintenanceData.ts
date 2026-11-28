import type { Fund } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { FundCustodianChoice, FundDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";

export function createFundDraft(record: Fund | undefined, baseCurrencyCode: string): FundDraft {
  return {
    classification: record?.classification ?? "PETTY_CASH",
    fundName: record?.fundName ?? "",
    custodianPartyId: record?.custodian.id ?? "",
    custodianName: record?.custodian.name ?? "",
    responsibilityCenterId: record?.responsibilityCenter.id ?? "",
    responsibilityCenterName: record?.responsibilityCenter.name ?? "",
    fundAccountId: record?.fundAccount.id ?? "",
    fundAccountCode: record?.fundAccount.code ?? "",
    fundAccountTitle: record?.fundAccount.title ?? "",
    currencyCode: record?.currencyCode ?? baseCurrencyCode,
    remarks: record?.remarks ?? "",
  };
}

/**
 * Selecting a custodian fills the fund's Responsibility Center from the employee's assigned center
 * (decision 2026-11-27), replacing any center already chosen. A custodian without an assigned center
 * leaves the current center as it is, never blank.
 */
export function applyFundCustodian(draft: FundDraft, custodian: FundCustodianChoice | null): FundDraft {
  const next = { ...draft, custodianPartyId: custodian?.partyId ?? "", custodianName: custodian?.name ?? "" };
  if (!custodian?.defaultResponsibilityCenterId) return next;
  return {
    ...next,
    responsibilityCenterId: custodian.defaultResponsibilityCenterId,
    responsibilityCenterName: custodian.defaultResponsibilityCenterName ?? "",
  };
}

/** Funds that left Pending keep their custodian, center and currency; those change only through a controlled process. */
export function isFundFundingLocked(record: Fund | undefined) {
  return Boolean(record && record.status !== "PENDING_FUNDING");
}
