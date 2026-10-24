import type { ProvisionalReceiptEntryView } from "@gr8books/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";

export const ProvisionalReceiptCollectionColumnIds = [
  "collectionType",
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

export type ProvisionalReceiptCollectionColumnId = (typeof ProvisionalReceiptCollectionColumnIds)[number];

export const ProvisionalReceiptCollectionProtectedColumnIds = new Set<ProvisionalReceiptCollectionColumnId>([
  "collectionType",
  "partyName",
]);

export const ProvisionalReceiptCollectionDefaultVisibleColumnIds = [
  "collectionType",
  "grossReceipt",
  "vatType",
  "cwtCode",
  "totalReceived",
  "partyName",
  "particulars",
  "responsibilityCenter",
] as const satisfies readonly ProvisionalReceiptCollectionColumnId[];

export const ProvisionalReceiptCollectionColumnLabels: Record<ProvisionalReceiptCollectionColumnId, string> = {
  collectionType: "Collection Type",
  grossReceipt: "Gross Amount",
  netOfVat: "Net of VAT",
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

export const ProvisionalReceiptCollectionColumnWidths: Record<ProvisionalReceiptCollectionColumnId, number> = {
  collectionType: 190,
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

export const ProvisionalReceiptAccountingColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyCode",
  "partyName",
  "particulars",
  "vatType",
  "cwtCode",
  "responsibilityCenter",
  "referenceNo",
] as const;

export type ProvisionalReceiptAccountingColumnId = (typeof ProvisionalReceiptAccountingColumnIds)[number];

export const ProvisionalReceiptAccountingProtectedColumnIds = new Set<ProvisionalReceiptAccountingColumnId>([
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
]);

export const ProvisionalReceiptAccountingDefaultVisibleColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "particulars",
] as const satisfies readonly ProvisionalReceiptAccountingColumnId[];

export const ProvisionalReceiptAccountingColumnLabels: Record<ProvisionalReceiptAccountingColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  partyCode: "Party Code",
  partyName: "Party Name",
  particulars: "Particulars",
  vatType: "VAT Type",
  cwtCode: "CWT Code",
  responsibilityCenter: "Responsibility Center",
  referenceNo: "Reference No",
  debit: "Debit",
  credit: "Credit",
};

export const ProvisionalReceiptAccountingColumnWidths: Record<ProvisionalReceiptAccountingColumnId, number> = {
  accountCode: 160,
  accountTitle: 260,
  partyCode: 150,
  partyName: 190,
  particulars: 300,
  vatType: 170,
  cwtCode: 140,
  responsibilityCenter: 190,
  referenceNo: 160,
  debit: 160,
  credit: 160,
};

export const ProvisionalReceiptCollectionEntryView: ProvisionalReceiptEntryView = "collection";
export const ProvisionalReceiptAccountingEntryView: ProvisionalReceiptEntryView = "accounting";
