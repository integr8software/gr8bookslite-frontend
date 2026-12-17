import { fetchReceiptTaxAccounts, type ReceiptTaxAccounts } from "@gr8books/frontend/products/books/data/cash-receipts/ReceiptTaxAccountsData";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import {
  officialReceiptControllerCreateV1,
  officialReceiptControllerFindAllV1,
  officialReceiptControllerFindOneV1,
  officialReceiptControllerUpdateStatusV1,
  officialReceiptControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/official-receipt/official-receipt";
import type {
  CreateOfficialReceiptDto,
  OfficialReceiptJournalEntryDto,
  OfficialReceiptControllerFindAllV1Params,
  OfficialReceiptResponseDto,
  OfficialReceiptResponseDtoStatus,
  UpdateOfficialReceiptStatusDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  calculateOfficialReceiptCwtAmount,
  calculateOfficialReceiptNetOfVat,
  calculateOfficialReceiptTotalReceived,
  calculateOfficialReceiptTotals,
  calculateOfficialReceiptVatAmount,
  syncOfficialReceiptCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipts/official-receipt/OfficialReceiptData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  OfficialReceiptFormValues,
  OfficialReceiptRecord,
  OfficialReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipts/official-receipt/OfficialReceiptTypes";
import { isCashPaymentClassification, toPaymentTypeClassificationLabel } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";

export type OfficialReceiptListData = Awaited<ReturnType<typeof officialReceiptControllerFindAllV1>>;
export type OfficialReceiptNumberSuggestion = { transactionNo: string };

type OfficialReceiptListQuery = {
  amountFrom?: number | null;
  amountTo?: number | null;
  branchUnitId?: number | null;
  documentDateFrom?: string | null;
  documentDateTo?: string | null;
  limit?: number;
  page?: number;
  search?: string | null;
  sortBy?: OfficialReceiptControllerFindAllV1Params["sortBy"];
  sortDirection?: OfficialReceiptControllerFindAllV1Params["sortDirection"];
  status?: OfficialReceiptStatus | "all" | null;
};

const StatusFromApi: Record<string, OfficialReceiptStatus> = {
  CANCELLED: "Cancelled",
  DISAPPROVED: "Disapproved",
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  POSTED: "Posted",
};

const StatusToApi: Record<OfficialReceiptStatus, UpdateOfficialReceiptStatusDto["status"]> = {
  Cancelled: "CANCELLED",
  Disapproved: "DISAPPROVED",
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
};

export async function fetchOfficialReceipts(query: OfficialReceiptListQuery = {}): Promise<OfficialReceiptListData> {
  return officialReceiptControllerFindAllV1(
    cleanQueryParams({
      amountFrom: query.amountFrom,
      amountTo: query.amountTo,
      branchUnitId: query.branchUnitId,
      documentDateFrom: query.documentDateFrom,
      documentDateTo: query.documentDateTo,
      limit: query.limit ?? 500,
      page: query.page ?? 1,
      search: query.search,
      sortBy: query.sortBy ?? "documentDate",
      sortDirection: query.sortDirection ?? "desc",
      status: query.status && query.status !== "all" ? mapStatusToApi(query.status) : undefined,
    }),
  );
}

export async function fetchOfficialReceipt(
  id: string,
  query: Pick<OfficialReceiptListQuery, "branchUnitId"> = {},
): Promise<OfficialReceiptRecord> {
  const response = await officialReceiptControllerFindOneV1(id, cleanQueryParams({ branchUnitId: query.branchUnitId }));

  return mapApiOfficialReceipt(response.receipt);
}

export async function fetchOfficialReceiptNumberSuggestion(
  branchUnitId?: number | null,
): Promise<OfficialReceiptNumberSuggestion> {
  return { transactionNo: await fetchTransactionNumberPreview("OR", branchUnitId) };
}

export async function createOfficialReceipt(
  values: OfficialReceiptFormValues,
  branchUnitId?: number | null,
): Promise<OfficialReceiptRecord> {
  const response = await officialReceiptControllerCreateV1(toApiOfficialReceiptPayload(values, branchUnitId, await fetchReceiptTaxAccounts()));

  return mapApiOfficialReceipt(response.receipt);
}

export async function updateOfficialReceipt(
  record: OfficialReceiptRecord,
  branchUnitId?: number | null,
): Promise<OfficialReceiptRecord> {
  const response = await officialReceiptControllerUpdateV1(
    record.id,
    { ...toApiOfficialReceiptPayload(record.formValues ?? createFormValuesFromRecord(record), branchUnitId, await fetchReceiptTaxAccounts()), transactionNo: record.transactionNo ?? record.receiptNo },
  );

  return mapApiOfficialReceipt(response.receipt);
}

export async function updateOfficialReceiptStatus(input: {
  recordId: string;
  status: OfficialReceiptStatus;
}): Promise<OfficialReceiptRecord> {
  const response = await officialReceiptControllerUpdateStatusV1(input.recordId, {
    status: mapStatusToApi(input.status),
  });

  return mapApiOfficialReceipt(response.receipt);
}

export function mapApiOfficialReceipt(receipt: OfficialReceiptResponseDto): OfficialReceiptRecord {
  const formValues = createFormValuesFromApi(receipt);
  const firstEntry = formValues.lineEntries[0];

  return {
    amount: receipt.grossAmount,
    createdBy: receipt.createdBy ?? null,
    createdAt: receipt.createdAt,
    collectionType: firstEntry?.collectionType ?? "",
    customerName: receipt.customerName,
    formValues,
    id: receipt.id,
    temporaryId: (receipt as OfficialReceiptResponseDto & { temporaryId?: string | null }).temporaryId ?? null,
    transactionNo: receipt.transactionNo,
    partyCode: receipt.customerCode,
    receiptDate: receipt.documentDate,
    receiptNo: receipt.receiptNo ?? receipt.transactionNo,
    referenceNo: receipt.referenceNo ?? "",
    remarks: receipt.remarks ?? "",
    status: mapStatusFromApi(receipt.status),
    updatedBy: receipt.updatedBy ?? null,
    updatedAt: receipt.updatedAt,
  };
}

function createFormValuesFromApi(receipt: OfficialReceiptResponseDto): OfficialReceiptFormValues {
  return {
    fundId: receipt.fundId,
    fundReturnPurpose: receipt.fundReturnPurpose,
    pcfRfCountSheetId: receipt.pcfRfCountSheetId,
    currency: receipt.currency,
    customerName: receipt.customerName,
    exchangeRate: receipt.exchangeRate.toFixed(4),
    lineEntries: createLineEntriesFromApi(receipt),
    partyCode: receipt.customerCode,
    paymentType: receipt.paymentType ?? "",
    paymentId: receipt.paymentId ?? "",
    paymentClassification: toPaymentTypeClassificationLabel(receipt.paymentClassification),
    settlementAccountCode: receipt.journalEntries[0]?.accountCode ?? "",
    settlementAccountTitle: receipt.journalEntries[0]?.accountTitle ?? "",
    fromBank: receipt.fromBank ?? "",
    fromAccountNo: receipt.fromAccountNo ?? "",
    toBank: receipt.toBank ?? "",
    toAccountNo: receipt.toAccountNo ?? "",
    bankName: receipt.bankName ?? "",
    checkNo: receipt.isMultiCheckNumber ? "" : receipt.details[0]?.checkNo ?? "",
    checkDate: receipt.isMultiCheckNumber ? "" : receipt.details[0]?.checkDate ?? "",
    isMultiCheckNumber: receipt.isMultiCheckNumber ?? false,
    receiptDate: receipt.documentDate,
    receiptNo: receipt.receiptNo ?? receipt.transactionNo,
    referenceNo: receipt.referenceNo ?? "",
    serviceInvoiceId: (receipt as { serviceInvoiceId?: string | null }).serviceInvoiceId ?? undefined,
    remarks: receipt.remarks ?? "",
    status: mapStatusFromApi(receipt.status),
  };
}

function createLineEntriesFromApi(receipt: OfficialReceiptResponseDto): OfficialReceiptFormValues["lineEntries"] {
  if (receipt.details.length === 0) {
    return receipt.journalEntries.map((entry) => ({
      accountCode: entry.accountCode,
      accountTitle: entry.accountTitle,
      bankName: "",
      checkDate: "",
      checkNo: "",
      collectionType: entry.particulars ?? "",
      credit: entry.credit.toFixed(2),
      customerName: entry.partyName ?? receipt.customerName,
      cwtCode: entry.atcCode ?? "WC 160",
      cwtPercent: "2.00",
      debit: entry.debit.toFixed(2),
      ewt: "0.0000",
      grossReceipt: Math.max(entry.debit, entry.credit).toFixed(4),
      id: entry.id,
      particulars: entry.particulars ?? "",
      partyCode: entry.partyCode ?? receipt.customerCode,
      partyName: entry.partyName ?? receipt.customerName,
      referenceNo: entry.refNo ?? receipt.referenceNo ?? "",
      responsibilityCenter: entry.responsibilityCenter ?? "",
      vat: "0.0000",
      vatExempt: "0.0000",
      vatPercent: "12.00",
      vatType: entry.vatType ?? "Output VAT (12%)",
    }));
  }

  return receipt.details.map((detail, index) => {
    const pairedJournalEntries = getJournalEntriesForDetail(receipt, index, detail.lineNumber);
    const accountEntry = [...pairedJournalEntries].reverse().find((entry) => entry.credit > 0);
    const debit = pairedJournalEntries.reduce((sum, entry) => sum + entry.debit, 0);
    const credit = pairedJournalEntries.reduce((sum, entry) => sum + entry.credit, 0);

    return {
      // The line's own saved account wins; older lines fall back to the journal entry.
      accountId: detail.accountId ?? "",
      accountCode: detail.accountCode ?? accountEntry?.accountCode ?? "",
      accountTitle: detail.accountTitle ?? accountEntry?.accountTitle ?? "",
      bankName: receipt.bankName ?? "",
      checkDate: detail.checkDate ?? "",
      checkNo: detail.checkNo ?? "",
      collectionType: detail.accountId && detail.description === detail.accountTitle ? "" : detail.description,
      credit: credit.toFixed(2),
      customerName: accountEntry?.partyName ?? receipt.customerName,
      cwtCode: detail.cwtCode ?? accountEntry?.atcCode ?? "WC 160",
      cwtPercent: detail.cwtPercent.toFixed(2),
      debit: debit.toFixed(2),
      ewt: detail.ewtAmount.toFixed(4),
      grossReceipt: detail.grossAmount.toFixed(4),
      id: detail.id,
      particulars: detail.particulars ?? accountEntry?.particulars ?? "",
      partyCode: detail.partyCode ?? accountEntry?.partyCode ?? receipt.customerCode,
      partyName: detail.partyName ?? accountEntry?.partyName ?? receipt.customerName,
      referenceNo: detail.referenceNo ?? accountEntry?.refNo ?? receipt.referenceNo ?? "",
      responsibilityCenter: detail.responsibilityCenter ?? accountEntry?.responsibilityCenter ?? "",
      vat: detail.vatAmount.toFixed(4),
      vatExempt: "0.0000",
      vatPercent: detail.vatPercent.toFixed(2),
      vatType: detail.vatType ?? accountEntry?.vatType ?? "Output VAT (12%)",
    };
  });
}

function getJournalEntriesForDetail(
  receipt: OfficialReceiptResponseDto,
  detailIndex: number,
  detailLineNumber: number,
) {
  const pairedEntries = receipt.journalEntries.slice(detailIndex * 2, detailIndex * 2 + 2);

  if (pairedEntries.length > 0) {
    return pairedEntries;
  }

  return receipt.journalEntries.filter((entry) => entry.lineNumber === detailLineNumber);
}

function toApiOfficialReceiptPayload(
  values: OfficialReceiptFormValues,
  branchUnitId: number | null | undefined,
  taxAccounts: ReceiptTaxAccounts,
): CreateOfficialReceiptDto & { cashAdvanceRefundNo?: string } {
  const syncedValues = syncOfficialReceiptCheckDetails(values);
  const currencyCode = values.currency.trim();
  const exchangeRate = toExchangeRate(values.exchangeRate);
  const totals = calculateOfficialReceiptTotals(syncedValues.lineEntries);
  const referenceNo = cleanOptional(syncedValues.referenceNo);

  return {
    fundId: syncedValues.fundId ?? null,
    fundReturnPurpose: syncedValues.fundReturnPurpose ?? null,
    pcfRfCountSheetId: syncedValues.pcfRfCountSheetId ?? null,
    billToName: cleanOptional(syncedValues.customerName),
    branchUnitId: branchUnitId ?? undefined,
    currency: currencyCode,
    customerCode: syncedValues.partyCode.trim(),
    customerName: syncedValues.customerName.trim(),
    details: syncedValues.lineEntries.map((line, index) => {
      const grossReceipt = toNumber(line.grossReceipt);
      const vatAmount = calculateOfficialReceiptVatAmount(line);
      const ewtAmount = calculateOfficialReceiptCwtAmount(line);

      return {
        cwtCode: cleanOptional(line.cwtCode),
        cwtPercent: toNumber(line.cwtPercent),
        // Collection Type is optional when the line carries its own account (e.g. a Cash Advance refund).
        description: line.collectionType.trim() || line.accountTitle.trim(),
        accountId: cleanOptional(line.accountId),
        accountCode: cleanOptional(line.accountCode),
        accountTitle: cleanOptional(line.accountTitle),
        discountAmount: 0,
        ewtAmount,
        grossAmount: grossReceipt,
        lineNumber: index + 1,
        checkNo: cleanOptional(line.checkNo),
        checkDate: cleanOptional(line.checkDate),
        netAmount: calculateOfficialReceiptNetOfVat(line),
        particulars: cleanOptional(line.particulars) ?? cleanOptional(line.collectionType),
        partyCode: cleanOptional(line.partyCode),
        partyName: cleanOptional(line.partyName) ?? cleanOptional(line.customerName),
        referenceNo: cleanOptional(line.referenceNo),
        responsibilityCenter: cleanOptional(line.responsibilityCenter),
        totalReceived: calculateOfficialReceiptTotalReceived(line),
        vatAmount,
        vatPercent: toNumber(line.vatPercent),
        vatType: cleanOptional(line.vatType),
        wvatAmount: 0,
      };
    }),
    discountAmount: 0,
    documentDate: syncedValues.receiptDate,
    dueDate: syncedValues.receiptDate,
    ewtAmount: totals.ewt,
    exchangeRate,
    grossAmount: totals.grossReceipt,
    journalEntries: createOfficialReceiptJournalEntries(syncedValues, currencyCode, exchangeRate, referenceNo, taxAccounts),
    netAmount: Math.max(totals.grossReceipt - totals.vat, 0),
    paymentId: cleanOptional(syncedValues.paymentId),
    isMultiCheckNumber: Boolean(syncedValues.isMultiCheckNumber),
    fromBank: cleanOptional(syncedValues.fromBank),
    toBank: cleanOptional(syncedValues.toBank),
    toAccountNo: cleanOptional(syncedValues.toAccountNo),
    receivableAccountCode: syncedValues.settlementAccountCode?.trim() || "",
    receivableAccountTitle: syncedValues.settlementAccountTitle?.trim() || "",
    receiptNo: cleanOptional(syncedValues.receiptNo),
    referenceNo,
    serviceInvoiceId: syncedValues.fundId || syncedValues.pcfRfCountSheetId ? null : cleanOptional(syncedValues.serviceInvoiceId),
    cashAdvanceRefundNo: syncedValues.cashAdvanceRefundNo || undefined,
    remarks: cleanOptional(syncedValues.remarks),
    transactionNo: cleanOptional(syncedValues.transactionNo || syncedValues.receiptNo),
    vatAmount: totals.vat,
    wvatAmount: 0,
  };
}

function createOfficialReceiptJournalEntries(
  values: OfficialReceiptFormValues,
  currencyCode: string,
  exchangeRate: number,
  fallbackReferenceNo: string | null,
  taxAccounts: ReceiptTaxAccounts,
): OfficialReceiptJournalEntryDto[] {
  const journalEntries: OfficialReceiptJournalEntryDto[] = [];

  for (const entry of values.lineEntries) {
    const grossReceipt = toNumber(entry.grossReceipt);
    const netOfVat = calculateOfficialReceiptNetOfVat(entry);
    const vatAmount = calculateOfficialReceiptVatAmount(entry);
    const cwtAmount = calculateOfficialReceiptCwtAmount(entry);
    const totalReceived = calculateOfficialReceiptTotalReceived(entry);

    if (grossReceipt <= 0) {
      continue;
    }

    journalEntries.push(
      createJournalEntry({
        accountCode: values.settlementAccountCode?.trim() || "",
        accountTitle: values.settlementAccountTitle?.trim() || "",
        credit: 0,
        debit: totalReceived,
        entry,
        fallbackReferenceNo,
        currencyCode,
        exchangeRate,
        lineNumber: journalEntries.length + 1,
      }),
    );

    if (cwtAmount > 0) {
      journalEntries.push(
        createJournalEntry({
          accountCode: taxAccounts.cwt?.accountCode ?? "",
          accountTitle: taxAccounts.cwt?.accountTitle ?? "",
          credit: 0,
          debit: cwtAmount,
          entry,
          fallbackReferenceNo,
          currencyCode,
          exchangeRate,
          lineNumber: journalEntries.length + 1,
        }),
      );
    }

    if (vatAmount > 0) {
      journalEntries.push(
        createJournalEntry({
          accountCode: taxAccounts.outputVat?.accountCode ?? "",
          accountTitle: taxAccounts.outputVat?.accountTitle ?? "",
          credit: vatAmount,
          debit: 0,
          entry,
          fallbackReferenceNo,
          currencyCode,
          exchangeRate,
          lineNumber: journalEntries.length + 1,
        }),
      );
    }

    journalEntries.push(
      createJournalEntry({
        accountCode: entry.accountCode.trim(),
        accountTitle: entry.accountTitle.trim(),
        credit: netOfVat,
        debit: 0,
        entry,
        fallbackReferenceNo,
        currencyCode,
        exchangeRate,
        lineNumber: journalEntries.length + 1,
      }),
    );
  }

  return journalEntries;
}

function createJournalEntry({
  accountCode,
  accountTitle,
  credit,
  currencyCode,
  debit,
  entry,
  exchangeRate,
  fallbackReferenceNo,
  lineNumber,
}: {
  accountCode: string;
  accountTitle: string;
  credit: number;
  currencyCode: string;
  debit: number;
  entry: OfficialReceiptFormValues["lineEntries"][number];
  exchangeRate: number;
  fallbackReferenceNo: string | null;
  lineNumber: number;
}): OfficialReceiptJournalEntryDto {
  return {
    accountCode,
    accountTitle,
    atcCode: cleanOptional(entry.cwtCode),
    credit,
    currencyCode,
    debit,
    exchangeRate,
    lineNumber,
    particulars: cleanOptional(entry.particulars) ?? cleanOptional(entry.collectionType),
    partyCode: cleanOptional(entry.partyCode),
    partyName: cleanOptional(entry.partyName) ?? cleanOptional(entry.customerName),
    referenceType: "OR",
    refNo: cleanOptional(entry.referenceNo) ?? fallbackReferenceNo,
    responsibilityCenter: cleanOptional(entry.responsibilityCenter),
    vatType: cleanOptional(entry.vatType),
  };
}

function createFormValuesFromRecord(record: OfficialReceiptRecord): OfficialReceiptFormValues {
  return {
    currency: "PHP",
    customerName: record.customerName,
    exchangeRate: "1.0000",
    lineEntries: record.formValues?.lineEntries ?? [],
    partyCode: record.partyCode,
    paymentType: record.formValues?.paymentType ?? "",
    paymentId: record.formValues?.paymentId ?? "",
    paymentClassification: record.formValues?.paymentClassification ?? "",
    bankName: record.formValues?.bankName ?? record.formValues?.lineEntries[0]?.bankName ?? "",
    checkNo: record.formValues?.checkNo ?? record.formValues?.lineEntries[0]?.checkNo ?? "",
    checkDate: record.formValues?.checkDate ?? record.formValues?.lineEntries[0]?.checkDate ?? "",
    isMultiCheckNumber: record.formValues?.isMultiCheckNumber ?? false,
    receiptDate: record.receiptDate,
    receiptNo: record.receiptNo,
    referenceNo: record.referenceNo,
    remarks: record.formValues?.remarks ?? "",
    status: record.status,
  };
}

function cleanQueryParams(params: Record<string, number | string | null | undefined>) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      if (value === undefined || value === null) return false;
      if (typeof value === "string" && value.trim() === "") return false;
      return true;
    }),
  );
}

function cleanOptional(value?: string | null) {
  const normalized = value?.trim() ?? "";

  return normalized || null;
}

function mapStatusFromApi(value: OfficialReceiptResponseDtoStatus): OfficialReceiptStatus {
  return StatusFromApi[value] ?? "Draft";
}

function mapStatusToApi(value: OfficialReceiptStatus): UpdateOfficialReceiptStatusDto["status"] {
  return StatusToApi[value] ?? "DRAFT";
}

function toExchangeRate(value: number | string | null | undefined) {
  const numberValue = toNumber(value, 1);

  return numberValue > 0 ? numberValue : 1;
}

function toNumber(value: number | string | null | undefined, fallback = 0) {
  const numberValue = typeof value === "string" ? parseMoneyNumberInput(value) : Number(value);

  return Number.isFinite(numberValue) ? numberValue : fallback;
}
