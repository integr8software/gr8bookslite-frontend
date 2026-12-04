import type { OfficialReceiptCopyFromRecord } from "@gr8books/frontend/products/books/types/cash-receipt/official-receipt/OfficialReceiptTypes";
import type { PcfRfCountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import type { FundReference, FundBalance } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { roundCurrency } from "@gr8books/frontend/shared/utils/currency.util";

export const FundReturnCopySource = "Fund Return";
export const FundSettlementCopySource = "Count Sheet Settlement";

export function buildFundReturnCopyRecord(fund: FundReference, balance: FundBalance): OfficialReceiptCopyFromRecord {
  const closing = fund.status === "FOR_CLOSURE";
  // Rounded so a float residue (e.g. 1e-10) never offers a 0.00 row.
  const amount = roundCurrency(closing ? balance.expectedCashAmount : Math.max(0, balance.availableAmount - balance.pendingReturnAmount));
  return {
    id: `fund-return:${fund.id}`, source: FundReturnCopySource, sourceNo: fund.fundCode,
    fundId: fund.id, fundReturnPurpose: closing ? "CLOSURE" : "DECREASE", pcfRfCountSheetId: null,
    partyName: fund.custodian.name, partyCode: fund.custodian.code, currency: fund.currencyCode,
    accountId: fund.fundAccount.id, accountCode: fund.fundAccount.code, accountTitle: fund.fundAccount.title,
    responsibilityCenter: fund.responsibilityCenter.name, amount: amount.toFixed(2),
    remarks: `${closing ? "Closure" : "Decrease"} return of ${fund.fundName}`,
    disabled: amount <= 0, disabledReason: amount <= 0 ? "No cash is available to return." : undefined,
  };
}

/** Include live documents when offering amounts; the backend repeats the check under the fund lock. */
export function getCountSettlementAmounts(sheet: PcfRfCountSheetRecord) {
  const direction = sheet.countResult === "SHORTAGE" ? -1 : 1;
  const resolving = sheet.settlementDocuments.reduce((sum, doc) => sum + Math.max(0, direction * doc.amount), 0);
  const restored = sheet.settlementDocuments.reduce((sum, doc) => sum + Math.max(0, -direction * doc.amount), 0);
  const postedResolved = sheet.settlementDocuments.filter((doc) => doc.status === "POSTED").reduce((sum, doc) => sum + Math.max(0, direction * doc.amount), 0);
  // Retained excess joined the allocation, so it can no longer be returned (decision 2026-12-02).
  const retained = sheet.countResult === "OVERAGE" ? sheet.retainedAmount ?? 0 : 0;
  return {
    unresolved: roundCurrency(Math.max(0, Math.abs(sheet.overShortAmount) - resolving)),
    restorable: roundCurrency(Math.max(0, postedResolved - restored - retained)),
  };
}

/**
 * Receipts copied from a count sheet (decision 2026-12-02):
 * - Overage recognition: Dr Fund / Cr the fund's Cash Over account.
 * - Shortage recovery (after a posted write-off): Dr Fund / Cr the write-off account, picked by the user.
 * - Excess return (after a posted recognition): Dr the receiving cash or bank / Cr Fund.
 */
export function buildFundSettlementReceiptCopyRecords(sheet: PcfRfCountSheetRecord, fund: FundReference): OfficialReceiptCopyFromRecord[] {
  const amounts = getCountSettlementAmounts(sheet);
  const common = {
    source: FundSettlementCopySource, sourceNo: sheet.sheetNo, documentDate: sheet.countDate, fundId: null, fundReturnPurpose: null, pcfRfCountSheetId: sheet.id,
    partyName: fund.custodian.name, partyCode: fund.custodian.code, currency: fund.currencyCode, responsibilityCenter: fund.responsibilityCenter.name,
  };
  if (sheet.countResult === "SHORTAGE") {
    const amount = amounts.restorable;
    return [{
      ...common, id: `fund-settlement:${sheet.id}`,
      settlementAccountCode: fund.fundAccount.code, settlementAccountTitle: fund.fundAccount.title,
      accountId: "", accountCode: "", accountTitle: "", amount: amount.toFixed(2),
      remarks: `Shortage recovery of ${sheet.sheetNo}; select the account the shortage was written off to.`,
      disabled: amount <= 0,
      disabledReason: amount <= 0 ? "Nothing to recover: post the shortage write-off (JV) first, or the written-off amount is already recovered." : undefined,
    }];
  }
  const overShort = fund.cashOverAccount;
  const recognize = amounts.unresolved;
  const returnable = amounts.restorable;
  return [
    {
      ...common, id: `fund-settlement:${sheet.id}`,
      settlementAccountCode: fund.fundAccount.code, settlementAccountTitle: fund.fundAccount.title,
      accountId: overShort?.id ?? "", accountCode: overShort?.code ?? "", accountTitle: overShort?.title ?? "", amount: recognize.toFixed(2),
      remarks: `Overage recognition of ${sheet.sheetNo}.`,
      disabled: recognize <= 0 || !overShort,
      disabledReason: !overShort
        ? `Set the Cash Over account of fund ${fund.fundCode} first.`
        : recognize <= 0 ? "The overage is already recognized." : undefined,
    },
    {
      ...common, id: `fund-excess-return:${sheet.id}`, sourceNo: `${sheet.sheetNo} (Return)`,
      accountId: fund.fundAccount.id, accountCode: fund.fundAccount.code, accountTitle: fund.fundAccount.title, amount: returnable.toFixed(2),
      remarks: `Return of excess cash of ${sheet.sheetNo} to the company.`,
      disabled: returnable <= 0,
      disabledReason: returnable <= 0 ? "No recognized excess remains to return: post the recognition first, or it is already returned or retained." : undefined,
    },
  ];
}
