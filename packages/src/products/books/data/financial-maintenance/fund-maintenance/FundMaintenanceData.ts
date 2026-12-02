import type { Fund } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { FundCustodianChoice, FundDraft } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";

export function createFundDraft(record: Fund | undefined, baseCurrencyCode: string): FundDraft {
  return {
    classification: record?.classification ?? "PETTY_CASH",
    accountingMethod: record?.accountingMethod ?? "IMPREST",
    fundName: record?.fundName ?? "",
    custodianPartyId: record?.custodian.id ?? "",
    custodianName: record?.custodian.name ?? "",
    responsibilityCenterId: record?.responsibilityCenter.id ?? "",
    responsibilityCenterName: record?.responsibilityCenter.name ?? "",
    responsibilityCenterOverridden: Boolean(record),
    fundAccountId: record?.fundAccount.id ?? "",
    fundAccountCode: record?.fundAccount.code ?? "",
    fundAccountTitle: record?.fundAccount.title ?? "",
    cashOverShortAccountId: record?.cashOverShortAccount?.id ?? "",
    cashOverShortAccountTitle: record?.cashOverShortAccount ? `${record.cashOverShortAccount.code} - ${record.cashOverShortAccount.title}` : "",
    projectId: record?.project?.id ?? "",
    projectName: record?.project?.name ?? "",
    currencyCode: record?.currencyCode ?? baseCurrencyCode,
    remarks: record?.remarks ?? "",
  };
}

/**
 * Default from the employee until the user deliberately selects a fund RC. Saved choices and manual
 * overrides remain independent of subsequent custodian changes (confirmed 2026-11-28).
 */
export function applyFundCustodian(draft: FundDraft, custodian: FundCustodianChoice | null): FundDraft {
  const next = { ...draft, custodianPartyId: custodian?.partyId ?? "", custodianName: custodian?.name ?? "" };
  if (draft.responsibilityCenterOverridden || !custodian?.defaultResponsibilityCenterId) return next;
  return {
    ...next,
    responsibilityCenterId: custodian.defaultResponsibilityCenterId,
    responsibilityCenterName: custodian.defaultResponsibilityCenterName ?? "",
  };
}

/** Funds that left Pending keep their custodian, center and currency; those change only through a controlled process. */
export function isFundFundingLocked(record: Fund | undefined) {
  return Boolean(record && record.status !== "PENDING");
}

/**
 * Accounting section title of a PCV/RF (decision 2026-12-01): an imprest voucher is memo only; a fluctuating voucher
 * previews its journal until Release Cash posts it.
 */
export function getFundVoucherAccountingTitle(accountingMethod: string | null | undefined, releaseJournal: { jeno: string; status: string } | null | undefined) {
  if (accountingMethod !== "FLUCTUATING") return "Accounting Entries (Memo Only)";
  return releaseJournal?.status === "Posted" ? `Accounting Entries · Posted (JE ${releaseJournal.jeno})` : "Accounting Entries (Preview · posts on Release Cash)";
}

/**
 * Replenishment preview for a Fluctuating fund: expenses were posted at release, so paying the replenishment
 * only restores the fund (Dr fund account / Cr cash), matching the payment journal. Imprest rows pass through.
 */
export function toFundReplenishmentAccountingRows<T extends { id: string; accountCode: string; accountTitle: string; debit: string; credit: string }>(
  rows: T[],
  fund: { accountingMethod?: string | null; fundAccount?: { code: string; title: string } | null } | undefined,
): T[] {
  const cashRow = rows.at(-1);
  if (fund?.accountingMethod !== "FLUCTUATING" || !fund.fundAccount || !cashRow?.id.endsWith("-accounting-cash")) return rows;
  return [
    { ...cashRow, id: cashRow.id.replace(/-cash$/, "-fund"), accountCode: fund.fundAccount.code, accountTitle: fund.fundAccount.title, debit: cashRow.credit, credit: "0.00" },
    cashRow,
  ];
}
