import type { FundReference } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

/** Copy From Fund (decision 2026-11-28): a CV/DV pays a fund's establishment (Pending fund) or an increase (Active fund). */
export const FundPaymentCopyPrefix = "FUND";
/** Copy From menu entry of fund payments (Cash and Disbursement Voucher). */
export const FundPaymentCopySource = "Fund";
/** A voucher pays one fund, so the Fund source picks a single record (radio buttons). */
export const FundPaymentCopySourceDisplay = { [FundPaymentCopySource]: { selectionMode: "single" as const } };
export type FundSourcePurpose = "ESTABLISHMENT" | "INCREASE";

export const getFundSourcePurpose = (fund: Pick<FundReference, "status">): FundSourcePurpose =>
  fund.status === "PENDING" ? "ESTABLISHMENT" : "INCREASE";

const FundSourceLabels: Record<FundSourcePurpose, string> = { ESTABLISHMENT: "Fund Establishment", INCREASE: "Fund Increase" };

/** One Copy From row per fund the voucher can pay. The amount is entered on the voucher line. */
export function buildFundPaymentCopyFromRecords(funds: FundReference[], copiedFundId?: string): AppCopyFromRecord[] {
  return funds.map((fund) => ({
    id: `${FundPaymentCopyPrefix}:${fund.id}`,
    currency: fund.currencyCode,
    disabled: copiedFundId === fund.id,
    disabledReason: copiedFundId === fund.id ? "Already added" : undefined,
    partyName: fund.custodian.name,
    remarks: `${FundSourceLabels[getFundSourcePurpose(fund)]} · ${fund.fundName}`,
    source: FundPaymentCopySource,
    sourceNo: fund.fundCode,
  }));
}

/** The fund a Copy From selection picked, or undefined when the selection is not a fund. */
export function findFundPaymentCandidate(funds: FundReference[], recordIds: string[]) {
  const ids = recordIds.filter((id) => id.startsWith(`${FundPaymentCopyPrefix}:`)).map((id) => id.slice(FundPaymentCopyPrefix.length + 1));
  return { selected: funds.filter((fund) => ids.includes(fund.id)), isFundSelection: ids.length > 0 };
}
