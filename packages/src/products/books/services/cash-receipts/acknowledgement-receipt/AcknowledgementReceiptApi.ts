import { fetchReceiptTaxAccounts, type ReceiptTaxAccounts } from "@gr8books/frontend/products/books/data/cash-receipts/ReceiptTaxAccountsData";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import {
  acknowledgementReceiptControllerCreateV1,
  acknowledgementReceiptControllerFindAllV1,
  acknowledgementReceiptControllerFindOneV1,
  acknowledgementReceiptControllerUpdateStatusV1,
  acknowledgementReceiptControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/acknowledgement-receipt/acknowledgement-receipt";
import type {
  CreateAcknowledgementReceiptDto,
  AcknowledgementReceiptJournalEntryDto,
  AcknowledgementReceiptControllerFindAllV1Params,
  AcknowledgementReceiptResponseDto,
  AcknowledgementReceiptResponseDtoStatus,
  UpdateAcknowledgementReceiptStatusDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  createAcknowledgementReceiptAccountingRows,
  calculateAcknowledgementReceiptCwtAmount,
  calculateAcknowledgementReceiptNetOfVat,
  calculateAcknowledgementReceiptTotalReceived,
  calculateAcknowledgementReceiptTotals,
  calculateAcknowledgementReceiptVatAmount,
  syncAcknowledgementReceiptCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  AcknowledgementReceiptFormValues,
  AcknowledgementReceiptRecord,
  AcknowledgementReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptTypes";
import { isCashPaymentClassification, toPaymentTypeClassificationLabel } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";

export type AcknowledgementReceiptListData = Awaited<ReturnType<typeof acknowledgementReceiptControllerFindAllV1>>;
export type AcknowledgementReceiptNumberSuggestion = { transactionNo: string };

type AcknowledgementReceiptListQuery = {
  amountFrom?: number | null;
  amountTo?: number | null;
  branchUnitId?: number | null;
  documentDateFrom?: string | null;
  documentDateTo?: string | null;
  limit?: number;
  page?: number;
  search?: string | null;
  sortBy?: AcknowledgementReceiptControllerFindAllV1Params["sortBy"];
  sortDirection?: AcknowledgementReceiptControllerFindAllV1Params["sortDirection"];
  status?: AcknowledgementReceiptStatus | "all" | null;
};

const StatusFromApi: Record<string, AcknowledgementReceiptStatus> = {
  CANCELLED: "Cancelled",
  DISAPPROVED: "Disapproved",
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  POSTED: "Posted",
};

const StatusToApi: Record<AcknowledgementReceiptStatus, UpdateAcknowledgementReceiptStatusDto["status"]> = {
  Cancelled: "CANCELLED",
  Disapproved: "DISAPPROVED",
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
};

export async function fetchAcknowledgementReceipts(query: AcknowledgementReceiptListQuery = {}): Promise<AcknowledgementReceiptListData> {
  return acknowledgementReceiptControllerFindAllV1(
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

export async function fetchAcknowledgementReceipt(
  id: string,
  query: Pick<AcknowledgementReceiptListQuery, "branchUnitId"> = {},
): Promise<AcknowledgementReceiptRecord> {
  const response = await acknowledgementReceiptControllerFindOneV1(id, cleanQueryParams({ branchUnitId: query.branchUnitId }));

  return mapApiAcknowledgementReceipt(response.receipt);
}

export async function fetchAcknowledgementReceiptNumberSuggestion(
  branchUnitId?: number | null,
): Promise<AcknowledgementReceiptNumberSuggestion> {
  return { transactionNo: await fetchTransactionNumberPreview("AR", branchUnitId) };
}

export async function createAcknowledgementReceipt(
  values: AcknowledgementReceiptFormValues,
  branchUnitId?: number | null,
): Promise<AcknowledgementReceiptRecord> {
  const response = await acknowledgementReceiptControllerCreateV1(toApiAcknowledgementReceiptPayload(values, branchUnitId, await fetchReceiptTaxAccounts()));

  return mapApiAcknowledgementReceipt(response.receipt);
}

export async function updateAcknowledgementReceipt(
  record: AcknowledgementReceiptRecord,
  branchUnitId?: number | null,
): Promise<AcknowledgementReceiptRecord> {
  const response = await acknowledgementReceiptControllerUpdateV1(
    record.id,
    { ...toApiAcknowledgementReceiptPayload(record.formValues ?? createFormValuesFromRecord(record), branchUnitId, await fetchReceiptTaxAccounts()), transactionNo: record.transactionNo ?? record.receiptNo },
  );

  return mapApiAcknowledgementReceipt(response.receipt);
}

export async function updateAcknowledgementReceiptStatus(input: {
  recordId: string;
  status: AcknowledgementReceiptStatus;
}): Promise<AcknowledgementReceiptRecord> {
  const response = await acknowledgementReceiptControllerUpdateStatusV1(input.recordId, {
    status: mapStatusToApi(input.status),
  });

  return mapApiAcknowledgementReceipt(response.receipt);
}

export function mapApiAcknowledgementReceipt(receipt: AcknowledgementReceiptResponseDto): AcknowledgementReceiptRecord {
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
    temporaryId: (receipt as AcknowledgementReceiptResponseDto & { temporaryId?: string | null }).temporaryId ?? null,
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

function createFormValuesFromApi(receipt: AcknowledgementReceiptResponseDto): AcknowledgementReceiptFormValues {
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

function createLineEntriesFromApi(receipt: AcknowledgementReceiptResponseDto): AcknowledgementReceiptFormValues["lineEntries"] {
  const revenueEntries = // Each line posts settlement, CWT, Output VAT then its revenue credit: the revenue is the credit not followed by another credit.
  receipt.journalEntries.filter((entry, index, entries) => entry.credit > 0 && !(entries[index + 1]?.credit > 0));
  return receipt.details.map((detail, index) => {
    const accountEntry = revenueEntries[index];
    const debit = detail.grossAmount;
    const credit = detail.grossAmount;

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
      customerName: detail.partyName ?? receipt.customerName,
      cwtCode: detail.cwtCode ?? "",
      cwtPercent: detail.cwtPercent.toFixed(2),
      debit: debit.toFixed(2),
      ewt: detail.ewtAmount.toFixed(4),
      grossReceipt: detail.grossAmount.toFixed(4),
      id: detail.id,
      particulars: detail.particulars ?? "",
      partyCode: detail.partyCode ?? receipt.customerCode,
      partyName: detail.partyName ?? receipt.customerName,
      referenceNo: detail.referenceNo ?? receipt.referenceNo ?? "",
      responsibilityCenter: detail.responsibilityCenter ?? "",
      vat: detail.vatAmount.toFixed(4),
      vatExempt: "0.0000",
      vatPercent: detail.vatPercent.toFixed(2),
      vatType: detail.vatType ?? "",
    };
  });
}

function toApiAcknowledgementReceiptPayload(
  values: AcknowledgementReceiptFormValues,
  branchUnitId: number | null | undefined,
  taxAccounts: ReceiptTaxAccounts,
): CreateAcknowledgementReceiptDto & { cashAdvanceRefundNo?: string } {
  const syncedValues = syncAcknowledgementReceiptCheckDetails(values);
  const currencyCode = values.currency.trim();
  const exchangeRate = toExchangeRate(values.exchangeRate);
  const totals = calculateAcknowledgementReceiptTotals(syncedValues.lineEntries);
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
      const vatAmount = calculateAcknowledgementReceiptVatAmount(line);
      const ewtAmount = calculateAcknowledgementReceiptCwtAmount(line);

      return {
        cwtCode: cleanOptional(line.cwtCode),
        cwtPercent: toNumber(line.cwtPercent),
        // Collection Type is optional when the line carries its own account (e.g. a Cash Advance refund).
        description: line.collectionType.trim() || line.accountTitle.trim(),
        accountId: cleanOptional(line.accountId),
        accountCode: cleanOptional(line.accountCode),
        accountTitle: cleanOptional(line.accountTitle),
        ewtAmount,
        grossAmount: grossReceipt,
        lineNumber: index + 1,
        checkNo: cleanOptional(line.checkNo),
        checkDate: cleanOptional(line.checkDate),
        netAmount: calculateAcknowledgementReceiptNetOfVat(line),
        particulars: cleanOptional(line.particulars) ?? cleanOptional(line.collectionType),
        partyCode: cleanOptional(line.partyCode),
        partyName: cleanOptional(line.partyName) ?? cleanOptional(line.customerName),
        referenceNo: cleanOptional(line.referenceNo),
        responsibilityCenter: cleanOptional(line.responsibilityCenter),
        totalReceived: calculateAcknowledgementReceiptTotalReceived(line),
        vatAmount,
        vatPercent: toNumber(line.vatPercent),
        vatType: cleanOptional(line.vatType),
      };
    }),
    discountAmount: 0,
    documentDate: syncedValues.receiptDate,
    dueDate: syncedValues.receiptDate,
    ewtAmount: totals.ewt,
    exchangeRate,
    grossAmount: totals.grossReceipt,
    journalEntries: createAcknowledgementReceiptJournalEntries(syncedValues, currencyCode, exchangeRate, referenceNo, taxAccounts),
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

function createAcknowledgementReceiptJournalEntries(
  values: AcknowledgementReceiptFormValues,
  currencyCode: string,
  exchangeRate: number,
  fallbackReferenceNo: string | null,
  taxAccounts: ReceiptTaxAccounts,
): AcknowledgementReceiptJournalEntryDto[] {
  return createAcknowledgementReceiptAccountingRows(values.lineEntries, {
    accountCode: values.settlementAccountCode?.trim() || "",
    accountTitle: values.settlementAccountTitle?.trim() || "",
  }, taxAccounts).map((entry, index) => ({
    accountCode: entry.accountCode,
    accountTitle: entry.accountTitle,
    atcCode: cleanOptional(entry.cwtCode),
    credit: toNumber(entry.credit),
    currencyCode,
    debit: toNumber(entry.debit),
    exchangeRate,
    lineNumber: index + 1,
    particulars: cleanOptional(entry.particulars),
    partyCode: cleanOptional(entry.partyCode),
    partyName: cleanOptional(entry.partyName),
    referenceType: "AR",
    refNo: cleanOptional(entry.referenceNo) ?? fallbackReferenceNo,
    responsibilityCenter: cleanOptional(entry.responsibilityCenter),
    vatType: cleanOptional(entry.vatType),
  }));
}

function createFormValuesFromRecord(record: AcknowledgementReceiptRecord): AcknowledgementReceiptFormValues {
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

function mapStatusFromApi(value: AcknowledgementReceiptResponseDtoStatus): AcknowledgementReceiptStatus {
  return StatusFromApi[value] ?? "Draft";
}

function mapStatusToApi(value: AcknowledgementReceiptStatus): UpdateAcknowledgementReceiptStatusDto["status"] {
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
