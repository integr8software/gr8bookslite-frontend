import type {
  DisbursementAccountingGridColumnId,
  DisbursementEntryColumnId,
  ExpenseEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
export const DisbursementVoucherLineEntriesField = "lineEntries";

export const DisbursementAccountingDebitColumnId: DisbursementAccountingGridColumnId = "debit";
export const DisbursementAccountingCreditColumnId: DisbursementAccountingGridColumnId = "credit";
export const DisbursementAccountingAmountColumnIds = new Set<DisbursementAccountingGridColumnId>([
  DisbursementAccountingDebitColumnId,
  DisbursementAccountingCreditColumnId,
]);

export const DefaultExpenseEntryColumnOrder: ExpenseEntryColumnId[] = [
  "partyCode",
  "partyName",
  "disbursementCode",
  "disbursementType",
  "amount",
  "vatCode",
  "vatPercent",
  "vatAmount",
  "netAmount",
  "ewtCode",
  "ewtPercent",
  "ewtAmount",
  "disburseAmount",
  "responsibilityCenterCode",
  "responsibilityCenter",
  "checkNo",
  "checkStatus",
  "particulars",
  "refId",
  "checkDate",
];

export const DefaultVisibleExpenseEntryColumnOrder: ExpenseEntryColumnId[] = [
  ...DefaultExpenseEntryColumnOrder.filter(
    (columnId) =>
      columnId !== "checkDate" &&
      columnId !== "vatPercent" &&
      columnId !== "ewtPercent" &&
      columnId !== "responsibilityCenterCode" &&
      columnId !== "responsibilityCenter",
  ),
];

export const ProtectedExpenseEntryColumnIds = new Set<ExpenseEntryColumnId>(["disbursementType", "amount"]);

export const DisbursementAccountingGridTaxRateOptions = ["0%", "1%", "2%", "5%", "12%"];

export const DefaultDisbursementAccountingGridColumnOrder: DisbursementAccountingGridColumnId[] = [
  "accountCode",
  "accountName",
  "particulars",
  "taxRate",
  "debit",
  "credit",
];

export const ProtectedDisbursementAccountingGridColumnIds = new Set<DisbursementAccountingGridColumnId>([
  "accountCode",
  "accountName",
  "debit",
  "credit",
]);

export const DefaultDisbursementAccountingGridColumnLabels: Record<DisbursementAccountingGridColumnId, string> = {
  accountCode: "Account Code",
  accountName: "Account Name",
  credit: "Credit",
  debit: "Debit",
  particulars: "Particulars",
  taxRate: "Tax Rate",
};

export const DefaultDisbursementAccountingGridColumnWidths: Record<DisbursementAccountingGridColumnId, number> = {
  accountCode: 160,
  accountName: 210,
  credit: 140,
  debit: 140,
  particulars: 260,
  taxRate: 125,
};

export const ExpenseEntryColumnLabels: Record<ExpenseEntryColumnId, string> = {
  disbursementCode: "Disbursement Code",
  disbursementType: "Disbursement Type",
  amount: "Gross Amount",
  checkDate: "Check Date",
  checkNo: "Check No.",
  checkStatus: "Check Status",
  netAmount: "Net of VAT",
  vatCode: "VAT Type",
  vatPercent: "VAT %",
  vatAmount: "VAT Amount",
  ewtCode: "EWT Code",
  ewtPercent: "EWT %",
  ewtAmount: "EWT Amount",
  disburseAmount: "Net Disbursement",
  partyCode: "Party Code",
  partyName: "Party Name",
  particulars: "Particulars",
  refId: "Reference No",
  responsibilityCenter: "Responsibility Center",
  responsibilityCenterCode: "Responsibility Center Code",
};

export const DefaultExpenseEntryColumnWidths: Record<ExpenseEntryColumnId, number> = {
  partyCode: 155,
  partyName: 220,
  disbursementCode: 205,
  disbursementType: 205,
  amount: 170,
  checkDate: 155,
  checkNo: 150,
  checkStatus: 170,
  netAmount: 155,
  vatCode: 220,
  vatPercent: 115,
  vatAmount: 155,
  ewtCode: 175,
  ewtPercent: 115,
  ewtAmount: 155,
  disburseAmount: 165,
  responsibilityCenterCode: 240,
  responsibilityCenter: 235,
  particulars: 260,
  refId: 170,
};

export const DefaultDisbursementEntryColumnOrder: DisbursementEntryColumnId[] = [
  "partyCode",
  "partyName",
  "accountCode",
  "accountName",
  "debit",
  "credit",
  "vatType",
  "ewtCode",
  "responsibilityCenterCode",
  "responsibilityCenter",
  "particulars",
  "refId",
];

export const DefaultVisibleDisbursementEntryColumnOrder: DisbursementEntryColumnId[] = [
  ...DefaultDisbursementEntryColumnOrder.filter(
    (columnId) => columnId !== "responsibilityCenterCode" && columnId !== "responsibilityCenter",
  ),
];

export const ProtectedDisbursementEntryColumnIds = new Set<DisbursementEntryColumnId>(["accountName", "debit", "credit"]);

export const DisbursementEntryColumnLabels: Record<DisbursementEntryColumnId, string> = {
  accountCode: "Account Code",
  accountName: "Account Title",
  ewtCode: "EWT Code",
  checkDate: "Check Date",
  checkNo: "Check No.",
  checkStatus: "Check Status",
  particulars: "Particulars",
  partyCode: "Party Code",
  partyName: "Party Name",
  refId: "Reference No",
  responsibilityCenter: "Responsibility Center",
  responsibilityCenterCode: "Responsibility Center Code",
  vatType: "VAT Type",
  debit: "Debit",
  credit: "Credit",
};

export const DefaultDisbursementEntryColumnWidths: Record<DisbursementEntryColumnId, number> = {
  partyCode: 155,
  partyName: 220,
  accountCode: 205,
  accountName: 220,
  debit: 135,
  credit: 135,
  vatType: 220,
  ewtCode: 175,
  responsibilityCenterCode: 240,
  responsibilityCenter: 235,
  particulars: 260,
  refId: 170,
  checkDate: 155,
  checkNo: 150,
  checkStatus: 170,
};

export const AccountingPartyFallbackValuePrefix = "entry-party:";
export const MultiCheckColumnIds = new Set<string>(["checkNo", "checkStatus", "checkDate"]);

export const DisbursementVoucherDetailTablePreferencesStorageKey = "gr8books:disbursement-voucher:detail-table-preferences-v2";
export const DisbursementVoucherAccountingTablePreferencesStorageKey = "gr8books:disbursement-voucher:accounting-table-preferences-v2";
export const CashDisbursementAccountingGridSessionStorageKey = "cash-disbursement-accounting-grid";

