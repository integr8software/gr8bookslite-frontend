import type { OfficialReceiptEntryView } from "@gr8books/frontend/products/books/types/cash-receipts/official-receipt/OfficialReceiptTypes";

export const OfficialReceiptCollectionColumnIds = [
  "collectionType",
  "accountCode",
  "accountTitle",
  "grossReceipt",
  "vatType",
  "vatPercent",
  "vatAmount",
  "netOfVat",
  "cwtCode",
  "cwtPercent",
  "cwtAmount",
  "totalReceived",
  "partyCode",
  "partyName",
  "particulars",
  "responsibilityCenter",
  "referenceNo",
  "checkNo",
  "checkDate",
] as const;

export type OfficialReceiptCollectionColumnId =
  (typeof OfficialReceiptCollectionColumnIds)[number];

export const OfficialReceiptCollectionProtectedColumnIds = new Set<OfficialReceiptCollectionColumnId>([
  "collectionType",
  "partyName",
]);

// Account Code / Title belong to the Accounting Entries view only, not the Collection Details.
export const OfficialReceiptCollectionDetailsHiddenColumnIds: ReadonlySet<string> = new Set(["accountCode", "accountTitle"]);

export const OfficialReceiptCollectionDefaultVisibleColumnIds = [
  "collectionType",
  "totalReceived",
  "partyName",
  "particulars",
  "responsibilityCenter",
] as const satisfies readonly OfficialReceiptCollectionColumnId[];

export const OfficialReceiptCollectionColumnLabels: Record<
  OfficialReceiptCollectionColumnId,
  string
> = {
  collectionType: "Collection Type",
  accountCode: "Account Code",
  accountTitle: "Account Title",
  grossReceipt: "Gross Amount",
  netOfVat: "Net of Value Added Tax",
  vatType: "VAT Type",
  vatPercent: "VAT %",
  vatAmount: "VAT Amount",
  cwtCode: "CWT Code",
  cwtPercent: "CWT %",
  cwtAmount: "CWT Amount",
  totalReceived: "Total Received",
  partyCode: "Party Code",
  partyName: "Party Name",
  particulars: "Particulars",
  responsibilityCenter: "Responsibility Center",
  referenceNo: "Reference No",
  checkNo: "Check No.",
  checkDate: "Check Date",
};

export const OfficialReceiptCollectionColumnWidths: Record<
  OfficialReceiptCollectionColumnId,
  number
> = {
  collectionType: 190,
  accountCode: 140,
  accountTitle: 220,
  grossReceipt: 150,
  netOfVat: 150,
  vatType: 170,
  vatPercent: 120,
  vatAmount: 150,
  cwtCode: 140,
  cwtPercent: 120,
  cwtAmount: 150,
  totalReceived: 160,
  partyCode: 140,
  partyName: 190,
  particulars: 220,
  responsibilityCenter: 190,
  referenceNo: 160,
  checkNo: 160,
  checkDate: 170,
};

export const OfficialReceiptAccountingColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
] as const;

export type OfficialReceiptAccountingColumnId =
  (typeof OfficialReceiptAccountingColumnIds)[number];

export const OfficialReceiptAccountingProtectedColumnIds =
  new Set<OfficialReceiptAccountingColumnId>([
    "accountCode",
    "accountTitle",
    "debit",
    "credit",
    "partyName",
    "particulars",
  ]);

export const OfficialReceiptAccountingDefaultVisibleColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
] as const satisfies readonly OfficialReceiptAccountingColumnId[];

export const OfficialReceiptAccountingColumnLabels: Record<
  OfficialReceiptAccountingColumnId,
  string
> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  partyName: "Party Name",
  particulars: "Particulars",
  debit: "Debit",
  credit: "Credit",
};

export const OfficialReceiptAccountingColumnWidths: Record<
  OfficialReceiptAccountingColumnId,
  number
> = {
  accountCode: 160,
  accountTitle: 260,
  partyName: 190,
  particulars: 300,
  debit: 160,
  credit: 160,
};

export const OfficialReceiptCollectionEntryView: OfficialReceiptEntryView = "collection";
export const OfficialReceiptAccountingEntryView: OfficialReceiptEntryView = "accounting";
