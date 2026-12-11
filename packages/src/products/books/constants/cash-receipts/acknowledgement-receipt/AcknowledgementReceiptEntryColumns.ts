import type { AcknowledgementReceiptEntryView } from "@gr8books/frontend/products/books/types/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptTypes";

export const AcknowledgementReceiptCollectionColumnIds = [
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

export type AcknowledgementReceiptCollectionColumnId = (typeof AcknowledgementReceiptCollectionColumnIds)[number];

export const AcknowledgementReceiptCollectionProtectedColumnIds = new Set<AcknowledgementReceiptCollectionColumnId>([
  "collectionType",
  "partyName",
]);

// Account Code / Title belong to the Accounting Entries view only, not the Collection Details.
export const AcknowledgementReceiptCollectionDetailsHiddenColumnIds: ReadonlySet<string> = new Set(["accountCode", "accountTitle"]);

export const AcknowledgementReceiptCollectionDefaultVisibleColumnIds = [
  "collectionType",
  "totalReceived",
  "partyName",
  "particulars",
  "responsibilityCenter",
] as const satisfies readonly AcknowledgementReceiptCollectionColumnId[];

export const AcknowledgementReceiptCollectionColumnLabels: Record<AcknowledgementReceiptCollectionColumnId, string> = {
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

export const AcknowledgementReceiptCollectionColumnWidths: Record<AcknowledgementReceiptCollectionColumnId, number> = {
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

export const AcknowledgementReceiptAccountingColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
] as const;

export type AcknowledgementReceiptAccountingColumnId = (typeof AcknowledgementReceiptAccountingColumnIds)[number];

export const AcknowledgementReceiptAccountingProtectedColumnIds = new Set<AcknowledgementReceiptAccountingColumnId>([
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
    "partyName",
  "particulars",
]);

export const AcknowledgementReceiptAccountingDefaultVisibleColumnIds = [
  "accountCode",
  "accountTitle",
  "debit",
  "credit",
  "partyName",
  "particulars",
] as const satisfies readonly AcknowledgementReceiptAccountingColumnId[];

export const AcknowledgementReceiptAccountingColumnLabels: Record<AcknowledgementReceiptAccountingColumnId, string> = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  partyName: "Party Name",
  particulars: "Particulars",
  debit: "Debit",
  credit: "Credit",
};

export const AcknowledgementReceiptAccountingColumnWidths: Record<AcknowledgementReceiptAccountingColumnId, number> = {
  accountCode: 160,
  accountTitle: 260,
  partyName: 190,
  particulars: 300,
  debit: 160,
  credit: 160,
};

export const AcknowledgementReceiptCollectionEntryView: AcknowledgementReceiptEntryView = "collection";
export const AcknowledgementReceiptAccountingEntryView: AcknowledgementReceiptEntryView = "accounting";
