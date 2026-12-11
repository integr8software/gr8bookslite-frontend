import type {
  FundDetailsEntryColumnId,
  RevolvingFundAccountingColumnId,
  RevolvingFundEntryView,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundDataEntryTypes";

export const RevolvingFundFundDetailsEntryView: RevolvingFundEntryView = "items";
export const RevolvingFundAccountingEntryView: RevolvingFundEntryView = "accounting";

export const DefaultFundDetailsEntryColumnOrder: FundDetailsEntryColumnId[] = [
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
  "supplierCode",
  "vatType",
  "vatPercent",
  "netAmount",
  "vatAmount",
  "ewtCode",
  "ewtPercent",
  "ewtAmount",
  "disburseAmount",
  "responsibilityCenterCode",
  "responsibilityCenterName",
  "date",
];

export const DefaultVisibleFundDetailsEntryColumnOrder: FundDetailsEntryColumnId[] = [
  ...DefaultFundDetailsEntryColumnOrder.filter(
    (columnId) =>
      columnId !== "vatPercent" &&
      columnId !== "date" &&
      columnId !== "ewtPercent" &&
      columnId !== "responsibilityCenterName",
  ),
];

export const ProtectedFundDetailsEntryColumnIds = new Set<FundDetailsEntryColumnId>([
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
]);

export const FundDetailsEntryColumnLabels: Record<FundDetailsEntryColumnId, string> = {
  disbursementType: "Disbursement Type",
  particulars: "Particulars",
  amount: "Gross Amount",
  supplierName: "Supplier Name",
  supplierCode: "Supplier Code",
  vatType: "VAT Type",
  vatPercent: "VAT %",
  netAmount: "Net of Value Added Tax",
  vatAmount: "VAT Amount",
  date: "Date",
  ewtCode: "ATC",
  ewtPercent: "ATC %",
  ewtAmount: "EWT Amount",
  disburseAmount: "Cash Released",
  responsibilityCenterCode: "Responsibility Center Code",
  responsibilityCenterName: "Responsibility Center",
};

export const DefaultFundDetailsEntryColumnWidths: Record<FundDetailsEntryColumnId, number> = {
  disbursementType: 220,
  particulars: 240,
  amount: 170,
  supplierName: 230,
  supplierCode: 190,
  vatType: 175,
  vatPercent: 120,
  netAmount: 160,
  vatAmount: 160,
  date: 140,
  ewtCode: 175,
  ewtPercent: 120,
  ewtAmount: 160,
  disburseAmount: 165,
  responsibilityCenterCode: 220,
  responsibilityCenterName: 240,
};

export const DefaultRevolvingFundAccountingEntryColumnOrder: RevolvingFundAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyCode",
  "partyName",
  "particulars",
];

export const DefaultVisibleRevolvingFundAccountingEntryColumnOrder: RevolvingFundAccountingColumnId[] = [
  ...DefaultRevolvingFundAccountingEntryColumnOrder,
];

export const ProtectedRevolvingFundAccountingColumnIds = new Set<RevolvingFundAccountingColumnId>([
  "accountTitle",
  "debit",
  "credit",
  "particulars",
]);

export const RevolvingFundAccountingColumnLabels: Record<RevolvingFundAccountingColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  partyCode: "Supplier Code",
  partyName: "Supplier Name",
  particulars: "Particulars",
};

export const DefaultRevolvingFundAccountingEntryColumnWidths: Record<RevolvingFundAccountingColumnId, number> = {
  accountCode: 175,
  accountTitle: 240,
  debit: 150,
  credit: 150,
  partyCode: 190,
  partyName: 230,
  particulars: 260,
};

export const RevolvingFundDetailTablePreferencesStorageKey = "gr8books:revolving-fund:detail-table-preferences-v2";
export const RevolvingFundAccountingTablePreferencesStorageKey = "gr8books:revolving-fund:accounting-table-preferences";
