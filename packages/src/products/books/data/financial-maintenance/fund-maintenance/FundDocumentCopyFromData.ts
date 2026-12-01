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
  return {
    unresolved: roundCurrency(Math.max(0, Math.abs(sheet.overShortAmount) - resolving)),
    restorable: roundCurrency(Math.max(0, postedResolved - restored)),
  };
}

export function buildFundSettlementReceiptCopyRecord(sheet: PcfRfCountSheetRecord, fund: FundReference): OfficialReceiptCopyFromRecord {
  const amounts = getCountSettlementAmounts(sheet);
  // A receipt debits the fund: recognize an overage or restore a previously written-off shortage.
  const amount = sheet.countResult === "SHORTAGE" ? amounts.restorable : amounts.unresolved;
  return {
    id: `fund-settlement:${sheet.id}`, source: FundSettlementCopySource, sourceNo: sheet.sheetNo,
    fundId: null, fundReturnPurpose: null, pcfRfCountSheetId: sheet.id,
    partyName: fund.custodian.name, partyCode: fund.custodian.code, currency: fund.currencyCode,
    settlementAccountCode: fund.fundAccount.code, settlementAccountTitle: fund.fundAccount.title,
    accountId: "", accountCode: "", accountTitle: "", amount: amount.toFixed(2),
    responsibilityCenter: fund.responsibilityCenter.name,
    remarks: `Settlement of ${sheet.sheetNo}; select the balancing collection account.`,
    disabled: amount <= 0, disabledReason: amount <= 0 ? "No receipt amount remains; use a JV to record a shortage write-off first." : undefined,
  };
}
