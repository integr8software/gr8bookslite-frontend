import type {
  DisbursementAccountingGridColumnId,
  DisbursementEntryColumnId,
  ExpenseEntryColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryTypes";
export const DisbursementVoucherLineEntriesField = "lineEntries";
export const DisbursementVoucherCashAdvanceAmountColumnWidth = 180;
export const DisbursementVoucherCashAdvanceDetailColumnIds: ExpenseEntryColumnId[] = ["partyName", "disbursementType", "amount", "particulars", "refId"];

export const DisbursementAccountingAccountNameColumnId: DisbursementAccountingGridColumnId = "accountName";
export const DisbursementAccountingDebitColumnId: DisbursementAccountingGridColumnId = "debit";
export const DisbursementAccountingCreditColumnId: DisbursementAccountingGridColumnId = "credit";
export const DisbursementAccountingAmountColumnIds = new Set<DisbursementAccountingGridColumnId>([
  DisbursementAccountingDebitColumnId,
  DisbursementAccountingCreditColumnId,
]);

export const DefaultExpenseEntryColumnOrder: ExpenseEntryColumnId[] = [
  "partyCode",
  "partyName",
  "disbursementType",
  "amount",
  "grossAmount",
  "vatCode",
  "vatPercent",
  "vatAmount",
  "netAmount",
  "atcTreatment",
  "atcCode",
  "atcPercent",
  "atcAmount",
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
      columnId !== "partyCode" &&
      columnId !== "vatPercent" &&
      columnId !== "atcPercent" &&
      columnId !== "responsibilityCenterCode" &&
      columnId !== "responsibilityCenter",
  ),
];

// Party Code (hidden by default), Party Name and Disbursement Type stay first, in that order.
export const DisbursementVoucherFrozenDetailColumnIds = new Set<ExpenseEntryColumnId>(["partyCode", "partyName", "disbursementType"]);
export const ProtectedExpenseEntryColumnIds = new Set<ExpenseEntryColumnId>(["disbursementType", "amount"]);

export const DisbursementAccountingGridTaxRateOptions = ["0%", "1%", "2%", "5%", "12%"];

export const DefaultDisbursementAccountingGridColumnOrder: DisbursementAccountingGridColumnId[] = [
  "accountCode",
  DisbursementAccountingAccountNameColumnId,
  "particulars",
  "taxRate",
  DisbursementAccountingDebitColumnId,
  DisbursementAccountingCreditColumnId,
];

export const ProtectedDisbursementAccountingGridColumnIds = new Set<DisbursementAccountingGridColumnId>([
  "accountCode",
  DisbursementAccountingAccountNameColumnId,
  DisbursementAccountingDebitColumnId,
  DisbursementAccountingCreditColumnId,
]);

export const DefaultDisbursementAccountingGridColumnLabels: Record<DisbursementAccountingGridColumnId, string> = {
  accountCode: "Account Code",
  accountName: "Account Title",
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
  disbursementType: "Disbursement Type",
  amount: "Amount",
  grossAmount: "Gross Amount",
  checkDate: "Check Date",
  checkNo: "Check No.",
  checkStatus: "Check Status",
  netAmount: "Net of Value Added Tax",
  vatCode: "VAT Type",
  vatPercent: "VAT %",
  vatAmount: "VAT Amount",
  atcCode: "EWT Code",
  atcTreatment: "EWT Treatment",
  atcPercent: "EWT %",
  atcAmount: "EWT Amount",
  disburseAmount: "Net Disbursement",
  partyCode: "Party Code",
  partyName: "Party Name",
  particulars: "Particulars",
  refId: "Reference No",
  responsibilityCenter: "Responsibility Center",
  responsibilityCenterCode: "Responsibility Center Code",
};

export const DefaultExpenseEntryColumnWidths: Record<ExpenseEntryColumnId, number> = {
  partyCode: 100,
  partyName: 170,
  disbursementType: 180,
  amount: 100,
  grossAmount: 110,
  checkDate: 155,
  checkNo: 150,
  checkStatus: 170,
  netAmount: 85,
  vatCode: 145,
  vatPercent: 70,
  vatAmount: 90,
  atcCode: 125,
  atcTreatment: 120,
  atcPercent: 70,
  atcAmount: 120,
  disburseAmount: 120,
  responsibilityCenterCode: 200,
  responsibilityCenter: 190,
  particulars: 170,
  refId: 115,
};

// Cash Advance copies show five columns; wider defaults so they fill the grid.
export const DisbursementVoucherCashAdvanceDetailColumnWidths: Record<ExpenseEntryColumnId, number> = {
  ...DefaultExpenseEntryColumnWidths,
  partyName: 240,
  disbursementType: 260,
  amount: 180,
  particulars: 360,
  refId: 180,
};

export const DefaultDisbursementEntryColumnOrder: DisbursementEntryColumnId[] = [
  "accountCode",
  "accountName",
  "debit",
  "credit",
  "partyName",
  "particulars",
  "refId",
];

export const DefaultVisibleDisbursementEntryColumnOrder: DisbursementEntryColumnId[] = [
  "accountCode",
  "accountName",
  "debit",
  "credit",
  "partyName",
  "particulars",
];

export const ProtectedDisbursementEntryColumnIds = new Set<DisbursementEntryColumnId>(["accountName", "debit", "credit"]);

export const DisbursementEntryColumnLabels: Record<DisbursementEntryColumnId, string> = {
  accountCode: "Account Code",
  accountName: "Account Title",
  atcCode: "EWT Code",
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
  partyCode: 100,
  partyName: 220,
  accountCode: 160,
  accountName: 220,
  debit: 105,
  credit: 105,
  vatType: 160,
  atcCode: 135,
  responsibilityCenterCode: 200,
  responsibilityCenter: 190,
  particulars: 260,
  refId: 170,
  checkDate: 155,
  checkNo: 150,
  checkStatus: 170,
};

export const AccountingPartyFallbackValuePrefix = "entry-party:";
export const MultiCheckColumnIds = new Set<string>(["checkNo", "checkStatus", "checkDate"]);

export const DisbursementVoucherDetailTablePreferencesStorageKey = "gr8books:disbursement-voucher:detail-table-preferences-v3";
// v4: copied Cash Advance rows show Party, Disbursement Type (read-only Account Title), Amount, Particulars and Reference;
// Account Code/Title columns belong to Accounting Entries.
export const DisbursementVoucherCashAdvanceDetailTablePreferencesStorageKey = `${DisbursementVoucherDetailTablePreferencesStorageKey}:cash-advance:v4`;
export const DisbursementVoucherAccountingTablePreferencesStorageKey = "gr8books:disbursement-voucher:accounting-table-preferences";
export const CashDisbursementAccountingGridSessionStorageKey = "cash-disbursement-accounting-grid";

