import type { CollectionReceiptEntryView } from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";

export const CollectionReceiptCollectionColumnIds = [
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

export type CollectionReceiptCollectionColumnId = (typeof CollectionReceiptCollectionColumnIds)[number];

export const CollectionReceiptCollectionProtectedColumnIds = new Set<CollectionReceiptCollectionColumnId>([
  "collectionType",
  "partyName",
]);

// Account Code / Title belong to the Accounting Entries view only, not the Collection Details.
export const CollectionReceiptCollectionDetailsHiddenColumnIds: ReadonlySet<string> = new Set(["accountCode", "accountTitle"]);

export const CollectionReceiptCollectionDefaultVisibleColumnIds = [
  "collectionType",
  "totalReceived",
  "partyName",
  "particulars",
  "responsibilityCenter",
] as const satisfies readonly CollectionReceiptCollectionColumnId[];

export const CollectionReceiptCollectionColumnLabels: Record<CollectionReceiptCollectionColumnId, string> = {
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

export const CollectionReceiptCollectionColumnWidths: Record<CollectionReceiptCollectionColumnId, number> = {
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

export const CollectionReceiptAccountingColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
] as const;

export type CollectionReceiptAccountingColumnId = (typeof CollectionReceiptAccountingColumnIds)[number];

export const CollectionReceiptAccountingProtectedColumnIds = new Set<CollectionReceiptAccountingColumnId>([
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
    "partyName",
  "particulars",
]);

export const CollectionReceiptAccountingDefaultVisibleColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
] as const satisfies readonly CollectionReceiptAccountingColumnId[];

export const CollectionReceiptAccountingColumnLabels: Record<CollectionReceiptAccountingColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  partyName: "Party Name",
  particulars: "Particulars",
  debit: "Debit",
  credit: "Credit",
};

export const CollectionReceiptAccountingColumnWidths: Record<CollectionReceiptAccountingColumnId, number> = {
  accountCode: 160,
  accountTitle: 260,
  partyName: 190,
  particulars: 300,
  debit: 160,
  credit: 160,
};

export const CollectionReceiptCollectionEntryView: CollectionReceiptEntryView = "collection";
export const CollectionReceiptAccountingEntryView: CollectionReceiptEntryView = "accounting";
