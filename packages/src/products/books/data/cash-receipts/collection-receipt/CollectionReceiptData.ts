import type { ReceiptTaxAccounts } from "@gr8books/frontend/products/books/data/cash-receipts/ReceiptTaxAccountsData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import { createVatTaxIdOptionsFromDefaultAccounts, parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import type {
  CollectionReceiptCopyFromRecord,
  CollectionReceiptFormValues,
  CollectionReceiptLineEntry,
  CollectionReceiptRecord,
  CollectionReceiptStatus,
  CollectionReceiptTotals,
} from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";

export const CollectionReceiptStorageKey = "gr8books.collection-receipt.receipts";

export function createReceiptOutputVatOptions(taxes: TaxDefaultAccountOption[]) {
  return createVatTaxIdOptionsFromDefaultAccounts(taxes).map((option) => {
    const name = option.name.replace(/\s+\[[^\]]+\]$/, "");
    const tax = taxes.find((item) => item.sourceKey === option.value);
    return {
      ...option,
      name: tax?.taxExempt || /\(\d+(?:\.\d+)?%\)$/.test(name) ? name : `${name} (${parsePercentage(tax?.taxRate ?? 0)}%)`,
      label: "",
    };
  });
}

export function createReceiptCwtOptions(taxes: AlphanumericTaxCode[]) {
  return taxes.filter((tax) => tax.taxType === "CWT").map((tax) => ({
    name: `${tax.officialAtcCode || tax.taxCode} (${parsePercentage(tax.taxRate)}%)`,
    description: tax.natureOfIncome || tax.taxDescription,
    value: tax.officialAtcCode || tax.taxCode,
  }));
}

export function getReceiptOutputVatSelection(taxes: TaxDefaultAccountOption[], vatType: string, vatPercent: string) {
  const matchingTaxes = taxes.filter((tax) => tax.taxCode === vatType);
  return (
    matchingTaxes.find((tax) => (tax.taxExempt ? 0 : parsePercentage(tax.taxRate)) === parsePercentage(vatPercent)) ??
    matchingTaxes[0]
  )?.sourceKey ?? vatType;
}

export function getReceiptOutputVatUpdate(taxes: TaxDefaultAccountOption[], sourceKey: string) {
  const tax = taxes.find((item) => item.sourceKey === sourceKey);
  return {
    vatType: tax?.taxCode ?? sourceKey,
    vatPercent: tax ? String(tax.taxExempt ? 0 : parsePercentage(tax.taxRate)) : "0",
  };
}


export const CollectionReceiptCopyFromRecords: CollectionReceiptCopyFromRecord[] = [];

export const CollectionReceiptCopySources = [
  "Billing",
  "Sales Invoice",
  "Service Invoice",
  "Statement of Account",
  "Billing Statement",
  "Billing Invoice",
  "Customer Order",
];

export function applyCopyFromRecordToCollectionReceiptForm(
  currentValues: CollectionReceiptFormValues,
  record: CollectionReceiptCopyFromRecord,
): CollectionReceiptFormValues {
  const partyName = record.partyName || record.customerName || currentValues.customerName;
  const partyCode = record.partyCode || currentValues.partyCode;
  const rawAmount = typeof record.amount === "string" ? record.amount.replace(/,/g, "") : "0";
  const numAmount = Number(rawAmount) || 0;
  const formattedAmount = numAmount > 0 ? numAmount.toFixed(2) : "0.00";
  const formattedGross = numAmount > 0 ? numAmount.toFixed(4) : "0.0000";

  const lineEntries: CollectionReceiptLineEntry[] =
    record.lineEntries && record.lineEntries.length > 0
      ? record.lineEntries.map((entry) => ({ ...entry }))
      : [
          createBlankCollectionReceiptLineEntry({
          accountId: record.accountId || "",
          accountCode: record.accountCode || "",
          accountTitle: record.accountTitle || "",
            collectionType: record.collectionType || "",
            bankName: record.bankName || "",
            checkNo: record.checkNo || "",
            checkDate: record.checkDate || "",
            credit: record.credit || formattedAmount,
            customerName: partyName,
            debit: record.debit || formattedAmount,
            grossReceipt: record.grossReceipt || formattedGross,
            partyCode,
            partyName,
            referenceNo: record.sourceNo,
            vatType: record.vatType || "",
            vatPercent: record.vatPercent || "0",
            // CWT already deducted on the Sales Invoice: do not withhold it again on the collection.
            cwtCode: Number(record.invoiceCwtAmount) > 0 ? "" : record.cwtCode || "",
            cwtPercent: Number(record.invoiceCwtAmount) > 0 ? "0" : record.cwtPercent || "0",
            invoiceCwtRecorded: Number(record.invoiceCwtAmount) > 0,
            particulars: record.source === "Sales Invoice" && /^service fees$/i.test((record.particulars || record.remarks || "").trim())
              ? `Collection of ${record.sourceNo}` : record.particulars || record.remarks || "",
            responsibilityCenter: record.responsibilityCenter || "",
            vat: record.vat || "0.0000",
            vatExempt: record.vatExempt || "0.0000",
            ewt: record.ewt || "0.0000",
          }),
        ];

  return {
    ...currentValues,
    fundId: record.fundId ?? null,
    discountAmount: record.fundId || record.pcfRfCountSheetId ? 0 : currentValues.discountAmount,
    fundReturnPurpose: record.fundReturnPurpose ?? null,
    pcfRfCountSheetId: record.pcfRfCountSheetId ?? null,
    settlementAccountCode: record.settlementAccountCode ?? (currentValues.pcfRfCountSheetId ? "" : currentValues.settlementAccountCode),
    settlementAccountTitle: record.settlementAccountTitle ?? (currentValues.pcfRfCountSheetId ? "" : currentValues.settlementAccountTitle),
    bankName: record.bankName || lineEntries[0]?.bankName || currentValues.bankName,
    checkDate: record.checkDate || lineEntries[0]?.checkDate || currentValues.checkDate,
    checkNo: record.checkNo || lineEntries[0]?.checkNo || currentValues.checkNo,
    customerName: partyName,
    partyCode,
    paymentType: record.paymentType || currentValues.paymentType,
    paymentId: record.paymentId ?? currentValues.paymentId,
    paymentClassification: record.paymentClassification ?? currentValues.paymentClassification,
    currency: record.currency || currentValues.currency,
    exchangeRate: record.exchangeRate || currentValues.exchangeRate,
    referenceNo: record.sourceNo,
    cashAdvanceRefundNo: record.cashAdvanceRefundNo ?? "",
    cashAdvanceRefundId: record.cashAdvanceRefundId,
    remarks: record.source === "Sales Invoice" ? record.remarks ?? "" : record.remarks || `Copied from ${record.source} ${record.sourceNo}`,
    lineEntries,
  };
}

const CollectionReceiptCopySourceLinkFields: Record<string, keyof CollectionReceiptLineEntry> = {
  billing: "billingId",
  "billing-invoice": "billingInvoiceId",
  "billing-statement": "billingStatementId",
  "sales-invoice": "salesInvoiceId",
  "service-invoice": "serviceInvoiceId",
};

/** Copy From links by id: the copied document is saved on the line as a foreign key for its source type. */
function getCollectionReceiptCopySourceLink(record: CollectionReceiptCopyFromRecord): Partial<CollectionReceiptLineEntry> {
  const field = record.sourceKind ? CollectionReceiptCopySourceLinkFields[record.sourceKind] : undefined;
  return field && record.sourceRecordId ? { [field]: record.sourceRecordId } : {};
}

export function applyCopyFromRecordsToCollectionReceiptForm(
  currentValues: CollectionReceiptFormValues,
  records: CollectionReceiptCopyFromRecord[],
): CollectionReceiptFormValues {
  if (records.length === 0) {
    return currentValues;
  }

  if (records.length === 1 && records[0]) {
    return applyCopyFromRecordToCollectionReceiptForm(currentValues, records[0]);
  }

  const firstRecord = records[0];
  if (!firstRecord) {
    return currentValues;
  }

  const partyName = firstRecord.partyName || firstRecord.customerName || currentValues.customerName;
  const partyCode = firstRecord.partyCode || currentValues.partyCode;
  const combinedRefNo = records.map((record) => record.sourceNo).join(", ");
  const combinedRemarks = records.map((record) => record.source === "Sales Invoice" ? record.remarks?.trim() : record.remarks || `Copied from ${record.source} ${record.sourceNo}`).filter(Boolean).join("\n");

  const lineEntries: CollectionReceiptLineEntry[] = records.flatMap((record, index) => {
    if (record.lineEntries && record.lineEntries.length > 0) {
      return record.lineEntries.map((entry, entryIndex) => ({
        ...entry,
        ...getCollectionReceiptCopySourceLink(record),
        id: `copied-line-${record.id}-${index}-${entryIndex}-${Date.now()}`,
        referenceNo: entry.referenceNo || record.sourceNo,
      }));
    }

    const rawAmount = typeof record.amount === "string" ? record.amount.replace(/,/g, "") : "0";
    const numAmount = Number(rawAmount) || 0;
    const formattedAmount = numAmount > 0 ? numAmount.toFixed(2) : "0.00";
    const formattedGross = numAmount > 0 ? numAmount.toFixed(4) : "0.0000";

    return [
      createBlankCollectionReceiptLineEntry({
        ...getCollectionReceiptCopySourceLink(record),
        id: `copied-line-${record.id}-${index}-${Date.now()}`,
          accountId: record.accountId || "",
          accountCode: record.accountCode || "",
          accountTitle: record.accountTitle || "",
        collectionType: record.collectionType || "",
        bankName: record.bankName || "",
        checkNo: record.checkNo || "",
        checkDate: record.checkDate || "",
        credit: record.credit || formattedAmount,
        customerName: record.partyName || record.customerName || partyName,
        debit: record.debit || formattedAmount,
        grossReceipt: record.grossReceipt || formattedGross,
        partyCode: record.partyCode || partyCode,
        partyName: record.partyName || record.customerName || partyName,
        referenceNo: record.sourceNo,
        vatType: record.vatType || "",
        vatPercent: record.vatPercent || "0",
        cwtCode: Number(record.invoiceCwtAmount) > 0 ? "" : record.cwtCode || "",
        cwtPercent: Number(record.invoiceCwtAmount) > 0 ? "0" : record.cwtPercent || "0",
        invoiceCwtRecorded: Number(record.invoiceCwtAmount) > 0,
        particulars: record.source === "Sales Invoice" && /^service fees$/i.test((record.particulars || record.remarks || "").trim())
          ? `Collection of ${record.sourceNo}` : record.particulars || record.remarks || "",
        responsibilityCenter: record.responsibilityCenter || "",
        vat: record.vat || "0.0000",
        vatExempt: record.vatExempt || "0.0000",
        ewt: record.ewt || "0.0000",
      }),
    ];
  });

  return {
    ...currentValues,
    fundId: null,
    fundReturnPurpose: null,
    pcfRfCountSheetId: null,
    bankName: firstRecord.bankName || lineEntries[0]?.bankName || currentValues.bankName,
    checkDate: firstRecord.checkDate || lineEntries[0]?.checkDate || currentValues.checkDate,
    checkNo: firstRecord.checkNo || lineEntries[0]?.checkNo || currentValues.checkNo,
    customerName: partyName,
    partyCode,
    paymentType: firstRecord.paymentType || currentValues.paymentType,
    paymentId: firstRecord.paymentId ?? currentValues.paymentId,
    paymentClassification: firstRecord.paymentClassification ?? currentValues.paymentClassification,
    currency: firstRecord.currency || currentValues.currency,
    exchangeRate: firstRecord.exchangeRate || currentValues.exchangeRate,
    referenceNo: combinedRefNo,
    cashAdvanceRefundNo: "",
    remarks: combinedRemarks,
    lineEntries: lineEntries.length > 0 ? lineEntries : currentValues.lineEntries,
  };
}

export function createBlankCollectionReceiptLineEntry(overrides: Partial<CollectionReceiptLineEntry> = {}): CollectionReceiptLineEntry {
  return {
    id: `cr-line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    accountCode: "",
    accountTitle: "",
    collectionType: "",
    customerName: "",
    partyCode: "",
    bankName: "",
    checkNo: "",
    checkDate: "",
    grossReceipt: "0.0000",
    vatType: "",
    vatPercent: "0",
    cwtCode: "",
    cwtPercent: "0",
    partyName: "",
    particulars: "",
    responsibilityCenter: "",
    vatExempt: "0.0000",
    vat: "0.0000",
    ewt: "0.0000",
    debit: "0.00",
    credit: "0.00",
    referenceNo: "",
    ...overrides,
  };
}

export function createCollectionReceiptFormValues(): CollectionReceiptFormValues {
  return {
    discountAmount: 0,
    receiptNo: "",
    receiptDate: new Date().toLocaleDateString("en-CA"),
    referenceNo: "",
    cashAdvanceRefundNo: "",
    customerName: "",
    partyCode: "",
    paymentType: "",
    paymentId: "",
    paymentClassification: "",
    settlementAccountCode: "",
    settlementAccountTitle: "",
    bankName: "",
    fromBank: "",
    fromAccountNo: "",
    toBank: "",
    toAccountNo: "",
    checkNo: "",
    checkDate: "",
    currency: "PHP",
    exchangeRate: "1.0000",
    status: "Draft",
    remarks: "",
    attachments: [],
    lineEntries: [
      createBlankCollectionReceiptLineEntry(),
    ],
  };
}

export function createCollectionReceiptFormValuesFromRecord(record: CollectionReceiptRecord): CollectionReceiptFormValues {
  if (record.formValues) {
    const firstEntry = record.formValues.lineEntries[0];

    return {
      ...record.formValues,
      bankName: record.formValues.bankName ?? firstEntry?.bankName ?? "",
      checkNo: record.formValues.checkNo ?? firstEntry?.checkNo ?? "",
      checkDate: record.formValues.checkDate ?? firstEntry?.checkDate ?? "",
      attachments: record.formValues.attachments ? [...record.formValues.attachments] : [],
      lineEntries: record.formValues.lineEntries.map((entry) => ({
        ...entry,
        bankName: entry.bankName ?? "",
        checkNo: entry.checkNo ?? "",
        checkDate: entry.checkDate ?? "",
        partyName: entry.partyName ?? entry.customerName ?? "",
        vatType: entry.vatType ?? "",
        vatPercent: entry.vatPercent ?? "0",
        cwtCode: entry.cwtCode ?? "",
        cwtPercent: entry.cwtPercent ?? "0",
        particulars: entry.particulars ?? "",
        responsibilityCenter: entry.responsibilityCenter ?? "",
      })),
    };
  }

  return {
    ...createCollectionReceiptFormValues(),
    receiptNo: record.receiptNo,
    receiptDate: record.receiptDate,
    referenceNo: record.referenceNo,
    customerName: record.customerName,
    partyCode: record.partyCode ?? "",
    bankName: "",
    checkNo: "",
    checkDate: "",
    status: record.status,
    attachments: [],
    lineEntries: [
      createBlankCollectionReceiptLineEntry({
        collectionType: record.collectionType,
        customerName: record.customerName,
        partyCode: record.partyCode ?? "",
        partyName: record.customerName,
        bankName: "",
        checkNo: "",
        checkDate: "",
        credit: record.amount.toFixed(2),
        grossReceipt: record.amount.toFixed(4),
        referenceNo: record.referenceNo,
      }),
    ],
  };
}

export function createCollectionReceiptRecordFromForm(
  values: CollectionReceiptFormValues,
  existingRecord?: CollectionReceiptRecord,
): CollectionReceiptRecord {
  const syncedValues = syncCollectionReceiptCheckDetails(values);
  const totals = calculateCollectionReceiptTotals(syncedValues.lineEntries);
  const firstEntry = syncedValues.lineEntries[0];
  const amount = Math.max(totals.grossReceipt, totals.debit, totals.credit);

  return {
    id: existingRecord?.id ?? `cr-${Date.now()}`,
    amount,
    collectionType: firstEntry?.collectionType || "",
    customerName: syncedValues.customerName || firstEntry?.customerName || "",
    partyCode: syncedValues.partyCode || firstEntry?.partyCode || "",
    formValues: {
      ...syncedValues,
      lineEntries: syncedValues.lineEntries.map((entry) => ({ ...entry })),
    },
    receiptDate: syncedValues.receiptDate,
    receiptNo: syncedValues.receiptNo,
    referenceNo: syncedValues.referenceNo || firstEntry?.referenceNo || "",
    remarks: syncedValues.remarks,
    status: normalizeCollectionReceiptStatus(syncedValues.status),
  };
}

export function syncCollectionReceiptCheckDetails(values: CollectionReceiptFormValues): CollectionReceiptFormValues {
  return {
    ...values,
    lineEntries: values.lineEntries.map((entry) => ({
      ...entry,
      bankName: values.bankName,
      checkDate: values.isMultiCheckNumber ? entry.checkDate : values.checkDate,
      checkNo: values.isMultiCheckNumber ? entry.checkNo : values.checkNo,
      customerName: entry.customerName || values.customerName,
      partyCode: entry.partyCode || values.partyCode,
      partyName: entry.partyName || values.customerName,
    })),
  };
}

export function calculateCollectionReceiptTotals(entries: CollectionReceiptLineEntry[]): CollectionReceiptTotals {
  return entries.reduce(
    (summary, entry) => {
      const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
      const vat = calculateCollectionReceiptVatAmount(entry);
      const ewt = calculateCollectionReceiptCwtAmount(entry);
      const netOfVat = calculateCollectionReceiptNetOfVat(entry);

      return {
        credit: summary.credit + vat + netOfVat,
        debit: summary.debit + calculateCollectionReceiptTotalReceived(entry) + ewt,
        ewt: summary.ewt + ewt,
        grossReceipt: summary.grossReceipt + grossReceipt,
        vat: summary.vat + vat,
        vatExempt: summary.vatExempt + parseMoneyNumberInput(entry.vatExempt),
      };
    },
    {
      credit: 0,
      debit: 0,
      ewt: 0,
      grossReceipt: 0,
      vat: 0,
      vatExempt: 0,
    },
  );
}

export function calculateCollectionReceiptVatAmount(entry: CollectionReceiptLineEntry) {
  const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
  const vatPercent = parseMoneyNumberInput(entry.vatPercent);

  return roundCollectionReceiptAmount(grossReceipt * (vatPercent / 100));
}

export function calculateCollectionReceiptCwtAmount(entry: CollectionReceiptLineEntry) {
  const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
  const cwtPercent = parseMoneyNumberInput(entry.cwtPercent);

  return roundCollectionReceiptAmount(grossReceipt * (cwtPercent / 100));
}

export function calculateCollectionReceiptNetOfVat(entry: CollectionReceiptLineEntry) {
  return roundCollectionReceiptAmount(
    Math.max(parseMoneyNumberInput(entry.grossReceipt) - calculateCollectionReceiptVatAmount(entry), 0),
  );
}

export function calculateCollectionReceiptTotalReceived(entry: CollectionReceiptLineEntry) {
  return roundCollectionReceiptAmount(
    Math.max(parseMoneyNumberInput(entry.grossReceipt) - calculateCollectionReceiptCwtAmount(entry), 0),
  );
}

/** Keep gross amount as the source for VAT, withholding, and journal entries. */
export function calculateCollectionReceiptGrossReceiptFromTotalReceived(totalReceived: string, cwtPercent: string): string {
  const received = Math.max(parseMoneyNumberInput(totalReceived), 0);
  const withholdingRate = parseMoneyNumberInput(cwtPercent) / 100;
  const gross = withholdingRate >= 1 ? received : Math.round((received / (1 - withholdingRate)) * 100) / 100;

  return gross.toFixed(4);
}

export function roundCollectionReceiptAmount(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatCollectionReceiptAmount(amount: number) {
  const formatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `(${formatted})` : formatted;
}

export function formatCollectionReceiptCurrency(amount: number) {
  return formatCollectionReceiptAmount(amount);
}

export function formatCollectionReceiptDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function countCollectionReceiptsByStatus(receipts: CollectionReceiptRecord[], status: CollectionReceiptStatus) {
  return receipts.filter((receipt) => receipt.status === status).length;
}

export function isCollectionReceiptActiveStatus(status: CollectionReceiptStatus) {
  return status === "For Approval" || status === "Posted";
}

export function formatCollectionReceiptPercentage(value: number, total: number) {
  if (total === 0) {
    return "0.00% of total";
  }

  return `${((value / total) * 100).toFixed(2)}% of total`;
}

export function collectionReceiptEntryHasData(entry: CollectionReceiptLineEntry) {
  return (
    entry.accountCode.trim() !== "" ||
    entry.accountTitle.trim() !== "" ||
    entry.collectionType.trim() !== "" ||
    entry.customerName.trim() !== "" ||
    entry.partyName.trim() !== "" ||
    entry.bankName.trim() !== "" ||
    entry.checkNo.trim() !== "" ||
    entry.checkDate.trim() !== "" ||
    entry.vatType.trim() !== "" ||
    entry.cwtCode.trim() !== "" ||
    entry.particulars.trim() !== "" ||
    entry.responsibilityCenter.trim() !== "" ||
    entry.referenceNo.trim() !== "" ||
    parseMoneyNumberInput(entry.grossReceipt) > 0 ||
    parseMoneyNumberInput(entry.vatExempt) > 0 ||
    parseMoneyNumberInput(entry.vat) > 0 ||
    parseMoneyNumberInput(entry.ewt) > 0 ||
    parseMoneyNumberInput(entry.vatPercent) > 0 ||
    parseMoneyNumberInput(entry.cwtPercent) > 0 ||
    parseMoneyNumberInput(entry.debit) > 0 ||
    parseMoneyNumberInput(entry.credit) > 0
  );
}

export function collectionReceiptEntryIsComplete(entry: CollectionReceiptLineEntry) {
  return (
    entry.collectionType.trim() !== "" &&
    (entry.customerName.trim() !== "" || entry.partyName.trim() !== "") &&
    (parseMoneyNumberInput(entry.grossReceipt) > 0 || parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0)
  );
}

export function shouldClearCollectionReceiptEntry(entry: CollectionReceiptLineEntry, action: "incomplete" | "no-data" | "with-data") {
  if (action === "with-data") {
    return collectionReceiptEntryHasData(entry);
  }

  if (action === "incomplete") {
    return collectionReceiptEntryHasData(entry) && !collectionReceiptEntryIsComplete(entry);
  }

  return !collectionReceiptEntryHasData(entry);
}

export function createCollectionReceiptAccountingRows(
  rows: CollectionReceiptLineEntry[],
  settlementAccount?: { accountCode: string; accountTitle: string },
  taxAccounts?: ReceiptTaxAccounts,
) {
  return rows.flatMap((row) => {
    const grossReceipt = parseMoneyNumberInput(row.grossReceipt);

    if (!row.collectionType.trim() && grossReceipt <= 0) {
      return [];
    }

    const netOfVat = calculateCollectionReceiptNetOfVat(row);
    const vatAmount = calculateCollectionReceiptVatAmount(row);
    const cwtAmount = calculateCollectionReceiptCwtAmount(row);
    const totalReceived = calculateCollectionReceiptTotalReceived(row);
    const commonFields = {
      bankName: row.bankName,
      checkDate: row.checkDate,
      checkNo: row.checkNo,
      collectionType: row.collectionType,
      customerName: row.partyName || row.customerName,
      cwtCode: row.cwtCode,
      cwtPercent: row.cwtPercent,
      grossReceipt: row.grossReceipt,
      particulars: row.particulars || row.collectionType,
      partyCode: row.partyCode,
      partyName: row.partyName || row.customerName,
      referenceNo: row.referenceNo,
      responsibilityCenter: row.responsibilityCenter,
      vat: formatCollectionReceiptAmount(vatAmount),
      vatExempt: row.vatExempt,
      vatPercent: row.vatPercent,
      vatType: row.vatType,
      ewt: formatCollectionReceiptAmount(cwtAmount),
    } satisfies Omit<CollectionReceiptLineEntry, "accountCode" | "accountTitle" | "credit" | "debit" | "id">;

    return [
      {
        ...commonFields,
        id: `${row.id}-cash`,
        accountCode: settlementAccount?.accountCode ?? "",
        accountTitle: settlementAccount?.accountTitle ?? "",
        debit: totalReceived.toFixed(2),
        credit: "0.00",
      },
      ...(cwtAmount > 0
        ? [
            {
              ...commonFields,
              id: `${row.id}-cwt`,
              accountCode: taxAccounts?.cwt?.accountCode ?? "",
              accountTitle: taxAccounts?.cwt?.accountTitle ?? "",
              debit: cwtAmount.toFixed(2),
              credit: "0.00",
            },
          ]
        : []),
      ...(vatAmount > 0
        ? [
            {
              ...commonFields,
              id: `${row.id}-vat`,
              accountCode: taxAccounts?.outputVat?.accountCode ?? "",
              accountTitle: taxAccounts?.outputVat?.accountTitle ?? "",
              debit: "0.00",
              credit: vatAmount.toFixed(2),
            },
          ]
        : []),
      {
        ...commonFields,
        id: `${row.id}-revenue`,
        accountCode: row.accountCode,
        accountTitle: row.accountTitle,
        debit: "0.00",
        credit: netOfVat.toFixed(2),
      },
    ];
  });
}

function normalizeCollectionReceiptStatus(value: string): CollectionReceiptStatus {
  const statuses: CollectionReceiptStatus[] = ["Cancelled", "Disapproved", "Draft", "For Approval", "Posted"];

  return statuses.includes(value as CollectionReceiptStatus) ? (value as CollectionReceiptStatus) : "Draft";
}

export function getCashAdvanceReference(referenceText: string) {
  return (
    referenceText
      .split(/[;,]/)
      .map((reference) => reference.trim())
      .find((reference) => /^CA:/i.test(reference))
      ?.split(":")
      .slice(1)
      .join(":")
      .trim() ?? ""
  );
}

/**
 * Reference the receipt workflow tracker uses to find the source chain (SQ → SO → DR → SI, or SQS → SVI).
 * The saved reference wins; a receipt opened from a source record falls back to that record's number.
 */
export function resolveReceiptWorkflowReferenceNo(
  referenceNo: string | null | undefined,
  linkedSourceNo?: string | null,
  urlSourceNo?: string | null,
) {
  return [referenceNo, linkedSourceNo, urlSourceNo].map((value) => value?.trim() ?? "").find(Boolean) ?? "";
}
