import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import { createVatTaxIdOptionsFromDefaultAccounts, parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import type {
  OfficialReceiptCopyFromRecord,
  OfficialReceiptFormValues,
  OfficialReceiptLineEntry,
  OfficialReceiptRecord,
  OfficialReceiptStatus,
  OfficialReceiptTotals,
} from "@gr8books/frontend/products/books/types/cash-receipt/official-receipt/OfficialReceiptTypes";

export const OfficialReceiptStorageKey = "gr8books.official-receipt.receipts";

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


export const OfficialReceiptPartyOptions = [
  { name: "Aster Foods Corporation", value: "Aster Foods Corporation" },
  { name: "Northline Retail Group", value: "Northline Retail Group" },
  { name: "Bluecrest Trading", value: "Bluecrest Trading" },
  { name: "Harborview Logistics", value: "Harborview Logistics" },
];

export const OfficialReceiptCopyFromRecords: OfficialReceiptCopyFromRecord[] = [
  {
    amount: "184,500.00",
    collectionType: "Customer payment",
    customerName: "Aster Foods Corporation",
    debit: "184,500.00",
    credit: "184,500.00",
    documentDate: "2026-07-08",
    grossReceipt: "184,500.0000",
    id: "si-2026-0211",
    partyCode: "PTY-0001",
    partyName: "Aster Foods Corporation",
    remarks: "Payment for Sales Invoice SI-2026-0211",
    source: "Sales invoice",
    sourceNo: "SI-2026-0211",
  },
  {
    amount: "92,400.00",
    collectionType: "Customer payment",
    customerName: "Aster Foods Corporation",
    debit: "92,400.00",
    credit: "92,400.00",
    documentDate: "2026-07-09",
    grossReceipt: "92,400.0000",
    id: "si-2026-0212",
    partyCode: "PTY-0001",
    partyName: "Aster Foods Corporation",
    remarks: "Payment for Sales Invoice SI-2026-0212",
    source: "Sales invoice",
    sourceNo: "SI-2026-0212",
  },
  {
    amount: "76,250.00",
    collectionType: "Service income",
    customerName: "Northline Retail Group",
    debit: "76,250.00",
    credit: "76,250.00",
    documentDate: "2026-07-04",
    grossReceipt: "76,250.0000",
    id: "soa-2026-0042",
    partyCode: "PTY-0002",
    partyName: "Northline Retail Group",
    remarks: "Settlement for Statement of Account SOA-2026-0042",
    source: "Statement of Account",
    sourceNo: "SOA-2026-0042",
  },
  {
    amount: "48,800.00",
    collectionType: "Customer payment",
    customerName: "Bluecrest Trading",
    debit: "48,800.00",
    credit: "48,800.00",
    documentDate: "2026-07-06",
    grossReceipt: "48,800.0000",
    id: "soa-2026-0043",
    partyCode: "PTY-0003",
    partyName: "Bluecrest Trading",
    remarks: "Settlement for Statement of Account SOA-2026-0043",
    source: "Statement of Account",
    sourceNo: "SOA-2026-0043",
  },
  {
    amount: "135,000.00",
    collectionType: "Service income",
    customerName: "Harborview Logistics",
    debit: "135,000.00",
    credit: "135,000.00",
    documentDate: "2026-07-10",
    grossReceipt: "135,000.0000",
    id: "bs-2026-0010",
    partyCode: "PTY-0005",
    partyName: "Harborview Logistics",
    remarks: "Collection for Billing Statement BS-2026-0010",
    source: "Billing Statement",
    sourceNo: "BS-2026-0010",
  },
  {
    amount: "64,300.00",
    collectionType: "Customer payment",
    customerName: "Mendoza and Lee Partners",
    debit: "64,300.00",
    credit: "64,300.00",
    documentDate: "2026-07-11",
    grossReceipt: "64,300.0000",
    id: "bi-2026-0035",
    partyCode: "PTY-0004",
    partyName: "Mendoza and Lee Partners",
    remarks: "Collection for Billing Invoice BI-2026-0035",
    source: "Billing Invoice",
    sourceNo: "BI-2026-0035",
  },
  {
    amount: "52,000.00",
    collectionType: "Advance deposit",
    customerName: "Bluecrest Trading",
    debit: "52,000.00",
    credit: "52,000.00",
    documentDate: "2026-07-12",
    grossReceipt: "52,000.0000",
    id: "ord-2026-0101",
    partyCode: "PTY-0003",
    partyName: "Bluecrest Trading",
    remarks: "Downpayment for Order ORD-2026-0101",
    source: "Customer Order",
    sourceNo: "ORD-2026-0101",
  },
];

export const OfficialReceiptCopySources = [
  "Sales invoice",
  "Statement of Account",
  "Billing Statement",
  "Billing Invoice",
  "Customer Order",
];

export function applyCopyFromRecordToOfficialReceiptForm(
  currentValues: OfficialReceiptFormValues,
  record: OfficialReceiptCopyFromRecord,
): OfficialReceiptFormValues {
  const partyName = record.partyName || record.customerName || currentValues.customerName;
  const partyCode = record.partyCode || currentValues.partyCode;
  const rawAmount = typeof record.amount === "string" ? record.amount.replace(/,/g, "") : "0";
  const numAmount = Number(rawAmount) || 0;
  const formattedAmount = numAmount > 0 ? numAmount.toFixed(2) : "0.00";
  const formattedGross = numAmount > 0 ? numAmount.toFixed(4) : "0.0000";

  const lineEntries: OfficialReceiptLineEntry[] = record.lineEntries && record.lineEntries.length > 0
    ? record.lineEntries.map((entry) => ({ ...entry }))
    : [
        createBlankOfficialReceiptLineEntry({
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
    cashAdvanceRefundNo: record.cashAdvanceRefundNo ?? "",
    cashAdvanceRefundId: record.cashAdvanceRefundId,
    remarks: record.remarks || `Copied from ${record.source} ${record.sourceNo}`,
    lineEntries,
  };
}

export function applyCopyFromRecordsToOfficialReceiptForm(
  currentValues: OfficialReceiptFormValues,
  records: OfficialReceiptCopyFromRecord[],
): OfficialReceiptFormValues {
  if (records.length === 0) {
    return currentValues;
  }

  if (records.length === 1 && records[0]) {
    return applyCopyFromRecordToOfficialReceiptForm(currentValues, records[0]);
  }

  const firstRecord = records[0];
  if (!firstRecord) {
    return currentValues;
  }

  const partyName = firstRecord.partyName || firstRecord.customerName || currentValues.customerName;
  const partyCode = firstRecord.partyCode || currentValues.partyCode;
  const combinedRefNo = records.map((record) => record.sourceNo).join(", ");
  const combinedRemarks = records
    .map((record) => record.remarks || `Copied from ${record.source} ${record.sourceNo}`)
    .join("\n");

  const lineEntries: OfficialReceiptLineEntry[] = records.flatMap((record, index) => {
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
      createBlankOfficialReceiptLineEntry({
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
    cashAdvanceRefundNo: "",
    remarks: combinedRemarks,
    lineEntries: lineEntries.length > 0 ? lineEntries : currentValues.lineEntries,
  };
}

export function createBlankOfficialReceiptLineEntry(overrides: Partial<OfficialReceiptLineEntry> = {}): OfficialReceiptLineEntry {
  return {
    id: `or-line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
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

export function createOfficialReceiptFormValues(): OfficialReceiptFormValues {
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
      createBlankOfficialReceiptLineEntry(),
    ],
  };
}

export function createOfficialReceiptFormValuesFromRecord(record: OfficialReceiptRecord): OfficialReceiptFormValues {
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
    ...createOfficialReceiptFormValues(),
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
      createBlankOfficialReceiptLineEntry({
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

export function createOfficialReceiptRecordFromForm(
  values: OfficialReceiptFormValues,
  existingRecord?: OfficialReceiptRecord,
): OfficialReceiptRecord {
  const syncedValues = syncOfficialReceiptCheckDetails(values);
  const totals = calculateOfficialReceiptTotals(syncedValues.lineEntries);
  const firstEntry = syncedValues.lineEntries[0];
  const amount = Math.max(totals.grossReceipt, totals.debit, totals.credit);

  return {
    id: existingRecord?.id ?? `or-${Date.now()}`,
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
    status: normalizeOfficialReceiptStatus(syncedValues.status),
  };
}

export function syncOfficialReceiptCheckDetails(
  values: OfficialReceiptFormValues,
): OfficialReceiptFormValues {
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

export function calculateOfficialReceiptTotals(entries: OfficialReceiptLineEntry[]): OfficialReceiptTotals {
  return entries.reduce(
    (summary, entry) => {
      const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
      const vat = calculateOfficialReceiptVatAmount(entry);
      const ewt = calculateOfficialReceiptCwtAmount(entry);
      const netOfVat = calculateOfficialReceiptNetOfVat(entry);

      return {
        credit: summary.credit + vat + netOfVat,
        debit: summary.debit + calculateOfficialReceiptTotalReceived(entry) + ewt,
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

export function calculateOfficialReceiptVatAmount(entry: OfficialReceiptLineEntry) {
  const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
  const vatPercent = parseMoneyNumberInput(entry.vatPercent);

  return roundOfficialReceiptAmount(grossReceipt * (vatPercent / 100));
}

export function calculateOfficialReceiptCwtAmount(entry: OfficialReceiptLineEntry) {
  const grossReceipt = parseMoneyNumberInput(entry.grossReceipt);
  const cwtPercent = parseMoneyNumberInput(entry.cwtPercent);

  return roundOfficialReceiptAmount(grossReceipt * (cwtPercent / 100));
}

export function calculateOfficialReceiptNetOfVat(entry: OfficialReceiptLineEntry) {
  return Math.max(parseMoneyNumberInput(entry.grossReceipt) - calculateOfficialReceiptVatAmount(entry), 0);
}

export function calculateOfficialReceiptTotalReceived(entry: OfficialReceiptLineEntry) {
  return Math.max(parseMoneyNumberInput(entry.grossReceipt) - calculateOfficialReceiptCwtAmount(entry), 0);
}

/** Keep gross amount as the source for VAT, withholding, and journal entries. */
export function calculateOfficialReceiptGrossReceiptFromTotalReceived(totalReceived: string, cwtPercent: string): string {
  const received = Math.max(parseMoneyNumberInput(totalReceived), 0);
  const withholdingRate = parseMoneyNumberInput(cwtPercent) / 100;
  const gross = withholdingRate >= 1 ? received : Math.round((received / (1 - withholdingRate)) * 100) / 100;

  return gross.toFixed(4);
}

function roundOfficialReceiptAmount(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatOfficialReceiptAmount(amount: number) {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatOfficialReceiptCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    currency: "PHP",
    style: "currency",
  }).format(amount);
}

export function formatOfficialReceiptDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function countOfficialReceiptsByStatus(receipts: OfficialReceiptRecord[], status: OfficialReceiptStatus) {
  return receipts.filter((receipt) => receipt.status === status).length;
}

export function isOfficialReceiptActiveStatus(status: OfficialReceiptStatus) {
  return status === "For Approval" || status === "Posted";
}

export function formatOfficialReceiptPercentage(value: number, total: number) {
  if (total === 0) {
    return "0.00% of total";
  }

  return `${((value / total) * 100).toFixed(2)}% of total`;
}

export function officialReceiptEntryHasData(entry: OfficialReceiptLineEntry) {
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

export function officialReceiptEntryIsComplete(entry: OfficialReceiptLineEntry) {
  return (
    entry.collectionType.trim() !== "" &&
    (entry.customerName.trim() !== "" || entry.partyName.trim() !== "") &&
    (parseMoneyNumberInput(entry.grossReceipt) > 0 || parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0)
  );
}

export function shouldClearOfficialReceiptEntry(
  entry: OfficialReceiptLineEntry,
  action: "incomplete" | "no-data" | "with-data",
) {
  if (action === "with-data") {
    return officialReceiptEntryHasData(entry);
  }

  if (action === "incomplete") {
    return officialReceiptEntryHasData(entry) && !officialReceiptEntryIsComplete(entry);
  }

  return !officialReceiptEntryHasData(entry);
}

export function createOfficialReceiptAccountingRows(
  rows: OfficialReceiptLineEntry[],
  settlementAccount?: { accountCode: string; accountTitle: string },
) {
  return rows.flatMap((row) => {
    const grossReceipt = parseMoneyNumberInput(row.grossReceipt);

    if (!row.collectionType.trim() && grossReceipt <= 0) {
      return [];
    }

    const netOfVat = calculateOfficialReceiptNetOfVat(row);
    const vatAmount = calculateOfficialReceiptVatAmount(row);
    const cwtAmount = calculateOfficialReceiptCwtAmount(row);
    const totalReceived = calculateOfficialReceiptTotalReceived(row);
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
      vat: formatOfficialReceiptAmount(vatAmount),
      vatExempt: row.vatExempt,
      vatPercent: row.vatPercent,
      vatType: row.vatType,
      ewt: formatOfficialReceiptAmount(cwtAmount),
    } satisfies Omit<
      OfficialReceiptLineEntry,
      "accountCode" | "accountTitle" | "credit" | "debit" | "id"
    >;

    return [
      {
        ...commonFields,
        id: `${row.id}-cash`,
        accountCode: settlementAccount?.accountCode ?? "",
        accountTitle: settlementAccount?.accountTitle ?? "Cash in Bank",
        debit: totalReceived.toFixed(2),
        credit: "0.00",
      },
      ...(cwtAmount > 0
        ? [
            {
              ...commonFields,
              id: `${row.id}-cwt`,
              accountCode: "1010104008",
              accountTitle: "Creditable Withholding Tax",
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
              accountCode: "2010002005",
              accountTitle: "Output VAT",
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

function normalizeOfficialReceiptStatus(value: string): OfficialReceiptStatus {
  const statuses: OfficialReceiptStatus[] = ["Cancelled", "Disapproved", "Draft", "For Approval", "Posted"];

  return statuses.includes(value as OfficialReceiptStatus) ? (value as OfficialReceiptStatus) : "Draft";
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
 * AI assistant prefill for a new OR, CR, AR or PVR, when the chat did not pick a source document to copy: the customer
 * chosen in the chat goes on the header and every line (like the form's customer field), and the first line gets the
 * purpose as particulars and the amount as gross receipt.
 */
export function applyReceiptTransactionPrefill<T extends { lineEntries?: Array<Record<string, unknown>> }>(
  values: T,
  prefill: { sourceReferenceNo?: string; partyName?: string; partyCode?: string },
  { purpose, amount }: { purpose?: string; amount?: string },
): T {
  if (!values.lineEntries?.length || prefill.sourceReferenceNo) return values;
  const customer = prefill.partyName && prefill.partyCode ? { customerName: prefill.partyName, partyCode: prefill.partyCode } : null;
  const lineEntries = customer
    ? values.lineEntries.map((line) => ({ ...line, ...customer, partyName: customer.customerName }))
    : values.lineEntries;
  const entry = lineEntries[0];
  return { ...values, ...(customer ?? {}), lineEntries: [{ ...entry,
    ...(purpose ? { particulars: purpose } : {}),
    ...(amount ? { grossReceipt: Number(amount).toFixed(4) } : {}) }, ...lineEntries.slice(1)] } as T;
}
