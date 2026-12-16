import type { ReceiptTaxAccounts } from "@gr8books/frontend/products/books/data/cash-receipts/ReceiptTaxAccountsData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import { createVatTaxIdOptionsFromDefaultAccounts, parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import type {
  AcknowledgementReceiptCopyFromRecord,
  AcknowledgementReceiptFormValues,
  AcknowledgementReceiptLineEntry,
  AcknowledgementReceiptRecord,
  AcknowledgementReceiptStatus,
  AcknowledgementReceiptTotals,
} from "@gr8books/frontend/products/books/types/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptTypes";

export const AcknowledgementReceiptStorageKey = "gr8books.acknowledgement-receipt.receipts";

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


export const AcknowledgementReceiptCopyFromRecords: AcknowledgementReceiptCopyFromRecord[] = [];

export const AcknowledgementReceiptCopySources = [
  "Sales invoice",
  "Statement of Account",
  "Billing Statement",
  "Billing Invoice",
  "Customer Order",
];

export function applyCopyFromRecordToAcknowledgementReceiptForm(
  currentValues: AcknowledgementReceiptFormValues,
  record: AcknowledgementReceiptCopyFromRecord,
): AcknowledgementReceiptFormValues {
  const partyName = record.partyName || record.customerName || currentValues.customerName;
  const partyCode = record.partyCode || currentValues.partyCode;
  const rawAmount = typeof record.amount === "string" ? record.amount.replace(/,/g, "") : "0";
  const numAmount = Number(rawAmount) || 0;
  const formattedAmount = numAmount > 0 ? numAmount.toFixed(2) : "0.00";
  const formattedGross = numAmount > 0 ? numAmount.toFixed(4) : "0.0000";

  const lineEntries: AcknowledgementReceiptLineEntry[] =
    record.lineEntries && record.lineEntries.length > 0
      ? record.lineEntries.map((entry) => ({ ...entry }))
      : [
          createBlankAcknowledgementReceiptLineEntry({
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
            cwtCode: record.cwtCode || "",
            cwtPercent: record.cwtPercent || "0",
            particulars: record.particulars || record.remarks || "",
            responsibilityCenter: record.responsibilityCenter || "",
            vat: record.vat || "0.0000",
            vatExempt: record.vatExempt || "0.0000",
            ewt: record.ewt || "0.0000",
          }),
        ];

  return {
    ...currentValues,
    serviceInvoiceId: record.fundId || record.pcfRfCountSheetId ? undefined : currentValues.serviceInvoiceId,
    fundId: record.fundId ?? null,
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
    cashAdvanceRefundNo: record.cashAdvanceRefundNo,
    cashAdvanceRefundId: record.cashAdvanceRefundId,
    remarks: record.remarks || `Copied from ${record.source} ${record.sourceNo}`,
    lineEntries,
  };
}

export function applyCopyFromRecordsToAcknowledgementReceiptForm(
  currentValues: AcknowledgementReceiptFormValues,
  records: AcknowledgementReceiptCopyFromRecord[],
): AcknowledgementReceiptFormValues {
  if (records.length === 0) {
    return currentValues;
  }

  if (records.length === 1 && records[0]) {
    return applyCopyFromRecordToAcknowledgementReceiptForm(currentValues, records[0]);
  }

  const firstRecord = records[0];
  if (!firstRecord) {
    return currentValues;
  }

  const partyName = firstRecord.partyName || firstRecord.customerName || currentValues.customerName;
  const partyCode = firstRecord.partyCode || currentValues.partyCode;
  const combinedRefNo = records.map((record) => record.sourceNo).join(", ");
  const combinedRemarks = records.map((record) => record.remarks || `Copied from ${record.source} ${record.sourceNo}`).join("\n");

  const lineEntries: AcknowledgementReceiptLineEntry[] = records.flatMap((record, index) => {
    if (record.lineEntries && record.lineEntries.length > 0) {
      return record.lineEntries.map((entry, entryIndex) => ({
        ...entry,
        id: `copied-line-${record.id}-${index}-${entryIndex}-${Date.now()}`,
        referenceNo: entry.referenceNo || record.sourceNo,
      }));
    }

    const rawAmount = typeof record.amount === "string" ? record.amount.replace(/,/g, "") : "0";
    const numAmount = Number(rawAmount) || 0;
    const formattedAmount = numAmount > 0 ? numAmount.toFixed(2) : "0.00";
    const formattedGross = numAmount > 0 ? numAmount.toFixed(4) : "0.0000";

    return [
      createBlankAcknowledgementReceiptLineEntry({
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
        cwtCode: record.cwtCode || "",
        cwtPercent: record.cwtPercent || "0",
        particulars: record.particulars || record.remarks || "",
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
    remarks: combinedRemarks,
    lineEntries: lineEntries.length > 0 ? lineEntries : currentValues.lineEntries,
  };
}

export function createBlankAcknowledgementReceiptLineEntry(
  overrides: Partial<AcknowledgementReceiptLineEntry> = {},
): AcknowledgementReceiptLineEntry {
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

export function createAcknowledgementReceiptFormValues(): AcknowledgementReceiptFormValues {
  return {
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
      createBlankAcknowledgementReceiptLineEntry(),
    ],
  };
}

export function createAcknowledgementReceiptFormValuesFromRecord(record: AcknowledgementReceiptRecord): AcknowledgementReceiptFormValues {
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
    ...createAcknowledgementReceiptFormValues(),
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
      createBlankAcknowledgementReceiptLineEntry({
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

export function createAcknowledgementReceiptRecordFromForm(
  values: AcknowledgementReceiptFormValues,
  existingRecord?: AcknowledgementReceiptRecord,
): AcknowledgementReceiptRecord {
  const syncedValues = syncAcknowledgementReceiptCheckDetails(values);
  const totals = calculateAcknowledgementReceiptTotals(syncedValues.lineEntries);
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
    status: normalizeAcknowledgementReceiptStatus(syncedValues.status),
  };
}

export function syncAcknowledgementReceiptCheckDetails(values: AcknowledgementReceiptFormValues): AcknowledgementReceiptFormValues {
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

export function calculateAcknowledgementReceiptTotals(entries: AcknowledgementReceiptLineEntry[]): AcknowledgementReceiptTotals {
  return entries.reduce(
    (summary, entry) => {
      const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
      const vat = calculateAcknowledgementReceiptVatAmount(entry);
      const ewt = calculateAcknowledgementReceiptCwtAmount(entry);
      const netOfVat = calculateAcknowledgementReceiptNetOfVat(entry);

      return {
        credit: summary.credit + vat + netOfVat,
        debit: summary.debit + calculateAcknowledgementReceiptTotalReceived(entry) + ewt,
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

export function calculateAcknowledgementReceiptVatAmount(entry: AcknowledgementReceiptLineEntry) {
  const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
  const vatPercent = parseMoneyNumberInput(entry.vatPercent);

  return roundAcknowledgementReceiptAmount(grossReceipt * (vatPercent / 100));
}

export function calculateAcknowledgementReceiptCwtAmount(entry: AcknowledgementReceiptLineEntry) {
  const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
  const cwtPercent = parseMoneyNumberInput(entry.cwtPercent);

  return roundAcknowledgementReceiptAmount(grossReceipt * (cwtPercent / 100));
}

export function calculateAcknowledgementReceiptNetOfVat(entry: AcknowledgementReceiptLineEntry) {
  return Math.max(parseMoneyNumberInput(entry.grossReceipt) - calculateAcknowledgementReceiptVatAmount(entry), 0);
}

export function calculateAcknowledgementReceiptTotalReceived(entry: AcknowledgementReceiptLineEntry) {
  return Math.max(parseMoneyNumberInput(entry.grossReceipt) - calculateAcknowledgementReceiptCwtAmount(entry), 0);
}

/** Keep gross amount as the source for VAT, withholding, and journal entries. */
export function calculateAcknowledgementReceiptGrossReceiptFromTotalReceived(totalReceived: string, cwtPercent: string): string {
  const received = Math.max(parseMoneyNumberInput(totalReceived), 0);
  const withholdingRate = parseMoneyNumberInput(cwtPercent) / 100;
  const gross = withholdingRate >= 1 ? received : Math.round((received / (1 - withholdingRate)) * 100) / 100;

  return gross.toFixed(4);
}

function roundAcknowledgementReceiptAmount(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatAcknowledgementReceiptAmount(amount: number) {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatAcknowledgementReceiptCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    currency: "PHP",
    style: "currency",
  }).format(amount);
}

export function formatAcknowledgementReceiptDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function countAcknowledgementReceiptsByStatus(receipts: AcknowledgementReceiptRecord[], status: AcknowledgementReceiptStatus) {
  return receipts.filter((receipt) => receipt.status === status).length;
}

export function isAcknowledgementReceiptActiveStatus(status: AcknowledgementReceiptStatus) {
  return status === "For Approval" || status === "Posted";
}

export function formatAcknowledgementReceiptPercentage(value: number, total: number) {
  if (total === 0) {
    return "0.00% of total";
  }

  return `${((value / total) * 100).toFixed(2)}% of total`;
}

export function acknowledgementReceiptEntryHasData(entry: AcknowledgementReceiptLineEntry) {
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

export function acknowledgementReceiptEntryIsComplete(entry: AcknowledgementReceiptLineEntry) {
  return (
    entry.collectionType.trim() !== "" &&
    (entry.customerName.trim() !== "" || entry.partyName.trim() !== "") &&
    (parseMoneyNumberInput(entry.grossReceipt) > 0 || parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0)
  );
}

export function shouldClearAcknowledgementReceiptEntry(
  entry: AcknowledgementReceiptLineEntry,
  action: "incomplete" | "no-data" | "with-data",
) {
  if (action === "with-data") {
    return acknowledgementReceiptEntryHasData(entry);
  }

  if (action === "incomplete") {
    return acknowledgementReceiptEntryHasData(entry) && !acknowledgementReceiptEntryIsComplete(entry);
  }

  return !acknowledgementReceiptEntryHasData(entry);
}

export function createAcknowledgementReceiptAccountingRows(
  rows: AcknowledgementReceiptLineEntry[],
  settlementAccount?: { accountCode: string; accountTitle: string },
  taxAccounts?: ReceiptTaxAccounts,
) {
  return rows.flatMap((row) => {
    const grossReceipt = parseMoneyNumberInput(row.grossReceipt);

    if (!row.collectionType.trim() && grossReceipt <= 0) {
      return [];
    }

    const netOfVat = calculateAcknowledgementReceiptNetOfVat(row);
    const vatAmount = calculateAcknowledgementReceiptVatAmount(row);
    const cwtAmount = calculateAcknowledgementReceiptCwtAmount(row);
    const totalReceived = calculateAcknowledgementReceiptTotalReceived(row);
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
      vat: formatAcknowledgementReceiptAmount(vatAmount),
      vatExempt: row.vatExempt,
      vatPercent: row.vatPercent,
      vatType: row.vatType,
      ewt: formatAcknowledgementReceiptAmount(cwtAmount),
    } satisfies Omit<AcknowledgementReceiptLineEntry, "accountCode" | "accountTitle" | "credit" | "debit" | "id">;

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

function normalizeAcknowledgementReceiptStatus(value: string): AcknowledgementReceiptStatus {
  const statuses: AcknowledgementReceiptStatus[] = ["Cancelled", "Disapproved", "Draft", "For Approval", "Posted"];

  return statuses.includes(value as AcknowledgementReceiptStatus) ? (value as AcknowledgementReceiptStatus) : "Draft";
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
