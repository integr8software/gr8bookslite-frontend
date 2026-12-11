import type {
  FundDetailsEntryColumnId,
  PettyCashVoucherAccountingColumnId,
  PettyCashVoucherEntryView,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherDataEntryTypes";

export const PettyCashVoucherFundDetailsEntryView: PettyCashVoucherEntryView = "items";
export const PettyCashVoucherAccountingEntryView: PettyCashVoucherEntryView = "accounting";
export const PettyCashVoucherDetailTablePreferencesStorageKey = "gr8books:petty-cash-voucher:detail-table-preferences";
export const PettyCashVoucherAccountingTablePreferencesStorageKey = "gr8books:petty-cash-voucher:accounting-table-preferences";

export const DefaultFundDetailsEntryColumnOrder: FundDetailsEntryColumnId[] = [
  "disbursementType",
  "particulars",
  "amount",
  "supplierName",
  "vatType",
  "vatPercent",
  "netAmount",
  "vatAmount",
  "atcTreatment",
  "atcCode",
  "atcPercent",
  "atcAmount",
  "disburseAmount",
  "responsibilityCenterName",
  "date",
];

export const DefaultVisibleFundDetailsEntryColumnOrder: FundDetailsEntryColumnId[] = [
  ...DefaultFundDetailsEntryColumnOrder.filter(
    (columnId) =>
      columnId !== "vatPercent" &&
      columnId !== "date" &&
      columnId !== "atcPercent" &&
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
  vatType: "VAT Type",
  vatPercent: "VAT %",
  netAmount: "Net of Value Added Tax",
  vatAmount: "VAT Amount",
  date: "Date",
  atcCode: "EWT Code",
  atcTreatment: "EWT Treatment",
  atcPercent: "EWT %",
  atcAmount: "EWT Amount",
  disburseAmount: "Net Amount Payable",
  responsibilityCenterName: "Responsibility Center",
};

export const DefaultFundDetailsEntryColumnWidths: Record<FundDetailsEntryColumnId, number> = {
  disbursementType: 220,
  particulars: 240,
  amount: 170,
  supplierName: 230,
  vatType: 175,
  vatPercent: 120,
  netAmount: 160,
  vatAmount: 160,
  date: 140,
  atcCode: 175,
  atcTreatment: 145,
  atcPercent: 120,
  atcAmount: 160,
  disburseAmount: 165,
  responsibilityCenterName: 240,
};

export const DefaultPettyCashVoucherAccountingEntryColumnOrder: PettyCashVoucherAccountingColumnId[] = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
];

export const DefaultVisiblePettyCashVoucherAccountingEntryColumnOrder: PettyCashVoucherAccountingColumnId[] = [
  ...DefaultPettyCashVoucherAccountingEntryColumnOrder,
];

export const ProtectedPettyCashVoucherAccountingColumnIds = new Set<PettyCashVoucherAccountingColumnId>([
  "accountTitle",
  "debit",
  "credit",
  "particulars",
]);

export const PettyCashVoucherAccountingColumnLabels: Record<PettyCashVoucherAccountingColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  partyName: "Supplier Name",
  particulars: "Particulars",
};

export const DefaultPettyCashVoucherAccountingEntryColumnWidths: Record<PettyCashVoucherAccountingColumnId, number> = {
  accountCode: 175,
  accountTitle: 240,
  debit: 150,
  credit: 150,
  partyName: 230,
  particulars: 260,
};
