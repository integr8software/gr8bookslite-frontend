import { fetchReceiptTaxAccounts, type ReceiptTaxAccounts } from "@gr8books/frontend/products/books/data/cash-receipts/ReceiptTaxAccountsData";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import {
  collectionReceiptControllerCreateV1,
  collectionReceiptControllerFindAllV1,
  collectionReceiptControllerFindOneV1,
  collectionReceiptControllerUpdateStatusV1,
  collectionReceiptControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/collection-receipt/collection-receipt";
import type {
  CreateCollectionReceiptDto,
  CollectionReceiptJournalEntryDto,
  CollectionReceiptControllerFindAllV1Params,
  CollectionReceiptResponseDto,
  CollectionReceiptResponseDtoStatus,
  UpdateCollectionReceiptStatusDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import {
  createCollectionReceiptAccountingRows,
  calculateCollectionReceiptCwtAmount,
  calculateCollectionReceiptNetOfVat,
  calculateCollectionReceiptTotalReceived,
  calculateCollectionReceiptTotals,
  calculateCollectionReceiptVatAmount,
  roundCollectionReceiptAmount,
  syncCollectionReceiptCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData";
import { getSharedResponsibilityCenter } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceResponsibilityCenterData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  CollectionReceiptFormValues,
  CollectionReceiptRecord,
  CollectionReceiptStatus,
  CollectionReceiptCopyFromRecord,
} from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import { isCashPaymentClassification, toPaymentTypeClassificationLabel } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";

type CollectionReceiptCopyFromSource = "billing" | "billing-invoice" | "billing-statement" | "sales-invoice" | "service-invoice";

type CollectionReceiptCopyFromCandidatesResponse = {
  records: Array<{
    accountCode?: string;
    accountTitle?: string;
    amount: number;
    currency: string;
    details?: Array<{ responsibilityCenter?: string | null }>;
    documentDate: string;
    exchangeRate: number;
    id: string;
    partyCode: string;
    partyName: string;
    responsibilityCenter?: string | null;
    remarks: string | null;
    invoiceCwtAmount?: number;
    sourceReferences?: Array<{
      moduleCode: "SQ" | "SO" | "DR" | "SQS";
      moduleRefNo: string;
      referenceDate?: string;
      sourceModule: "Sales Quotation" | "Sales Order" | "Delivery Receipt" | "Service Quotation";
      sourceRecordId?: string;
    }>;
    source: string;
    sourceNo: string;
  }>;
};

export async function fetchCollectionReceiptCopyFromCandidates(
  source: CollectionReceiptCopyFromSource,
  branchUnitId?: number | null,
  filters: { search?: string; sourceId?: string } = {},
): Promise<CollectionReceiptCopyFromRecord[]> {
  const response = await ApiClient.get<CollectionReceiptCopyFromCandidatesResponse>(
    "/cash-receipts/collection-receipt/copy-from/candidates",
    { params: cleanQueryParams({ source, branchUnitId, ...filters, page: 1, limit: filters.sourceId ? 1 : 500 }) },
  );

  const isInvoiceSource = source === "sales-invoice" || source === "service-invoice" || source === "billing-invoice";

  return response.data.records.map((record) => ({
    id: `${source}-${record.id}`,
    sourceRecordId: record.id,
    sourceKind: source,
    source: record.source,
    sourceNo: record.sourceNo,
    sourceReferences: record.sourceReferences ?? [],
    invoiceCwtAmount: record.invoiceCwtAmount ?? 0,
    partyName: record.partyName,
    responsibilityCenter: record.responsibilityCenter ?? (source === "service-invoice" ? getSharedResponsibilityCenter(record.details) || undefined : undefined),
    customerName: record.partyName,
    partyCode: record.partyCode,
    documentDate: record.documentDate,
    amount: record.amount.toFixed(2),
    grossReceipt: record.amount.toFixed(4),
    accountCode: record.accountCode,
    accountTitle: record.accountTitle,
    collectionType: isInvoiceSource ? record.accountTitle : undefined,
    currency: isInvoiceSource ? record.currency : undefined,
    exchangeRate: isInvoiceSource ? String(record.exchangeRate) : undefined,
    remarks: record.remarks ?? "",
  }));
}

export type CollectionReceiptListData = Awaited<ReturnType<typeof collectionReceiptControllerFindAllV1>>;
export type CollectionReceiptNumberSuggestion = { transactionNo: string };

type CollectionReceiptListQuery = {
  amountFrom?: number | null;
  amountTo?: number | null;
  branchUnitId?: number | null;
  documentDateFrom?: string | null;
  documentDateTo?: string | null;
  limit?: number;
  page?: number;
  search?: string | null;
  sortBy?: CollectionReceiptControllerFindAllV1Params["sortBy"];
  sortDirection?: CollectionReceiptControllerFindAllV1Params["sortDirection"];
  status?: CollectionReceiptStatus | "all" | null;
};

const StatusFromApi: Record<string, CollectionReceiptStatus> = {
  CANCELLED: "Cancelled",
  DISAPPROVED: "Disapproved",
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  POSTED: "Posted",
};

const StatusToApi: Record<CollectionReceiptStatus, UpdateCollectionReceiptStatusDto["status"]> = {
  Cancelled: "CANCELLED",
  Disapproved: "DISAPPROVED",
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
};

export async function fetchCollectionReceipts(query: CollectionReceiptListQuery = {}): Promise<CollectionReceiptListData> {
  return collectionReceiptControllerFindAllV1(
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

export async function fetchCollectionReceipt(
  id: string,
  query: Pick<CollectionReceiptListQuery, "branchUnitId"> = {},
): Promise<CollectionReceiptRecord> {
  const response = await collectionReceiptControllerFindOneV1(id, cleanQueryParams({ branchUnitId: query.branchUnitId }));

  return mapApiCollectionReceipt(response.receipt);
}

export async function fetchCollectionReceiptNumberSuggestion(branchUnitId?: number | null): Promise<CollectionReceiptNumberSuggestion> {
  return { transactionNo: await fetchTransactionNumberPreview("CR", branchUnitId) };
}

export async function createCollectionReceipt(
  values: CollectionReceiptFormValues,
  branchUnitId?: number | null,
): Promise<CollectionReceiptRecord> {
  const response = await collectionReceiptControllerCreateV1(toApiCollectionReceiptPayload(values, branchUnitId, await fetchReceiptTaxAccounts()));

  return mapApiCollectionReceipt(response.receipt);
}

export async function updateCollectionReceipt(
  record: CollectionReceiptRecord,
  branchUnitId?: number | null,
  expectedUpdatedAt?: string,
): Promise<CollectionReceiptRecord> {
  const payload = {
    ...toApiCollectionReceiptPayload(record.formValues ?? createFormValuesFromRecord(record), branchUnitId, await fetchReceiptTaxAccounts()),
    transactionNo: record.transactionNo ?? record.receiptNo,
    expectedUpdatedAt,
  };
  const response = await collectionReceiptControllerUpdateV1(record.id, payload);

  return mapApiCollectionReceipt(response.receipt);
}

export async function updateCollectionReceiptStatus(input: {
  recordId: string;
  status: CollectionReceiptStatus;
}): Promise<CollectionReceiptRecord> {
  const response = await collectionReceiptControllerUpdateStatusV1(input.recordId, {
    status: mapStatusToApi(input.status),
  });

  return mapApiCollectionReceipt(response.receipt);
}

export function mapApiCollectionReceipt(receipt: CollectionReceiptResponseDto): CollectionReceiptRecord {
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
    temporaryId: receipt.temporaryId ?? null,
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

function createFormValuesFromApi(receipt: CollectionReceiptResponseDto): CollectionReceiptFormValues {
  return {
    fundId: receipt.fundId,
    fundReturnPurpose: receipt.fundReturnPurpose,
    pcfRfCountSheetId: receipt.pcfRfCountSheetId,
    discountAmount: receipt.discountAmount,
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
    remarks: receipt.remarks ?? "",
    status: mapStatusFromApi(receipt.status),
  };
}

function createLineEntriesFromApi(receipt: CollectionReceiptResponseDto): CollectionReceiptFormValues["lineEntries"] {
  const invoiceCwtReferences = new Set((receipt as CollectionReceiptResponseDto & { invoiceCwtReferences?: string[] }).invoiceCwtReferences ?? []);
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
      ...pickCollectionReceiptSourceLinks(detail),
      invoiceCwtRecorded: invoiceCwtReferences.has(detail.referenceNo ?? receipt.referenceNo ?? ""),
      responsibilityCenter: detail.responsibilityCenter ?? "",
      vat: detail.vatAmount.toFixed(4),
      vatExempt: "0.0000",
      vatPercent: detail.vatPercent.toFixed(2),
      vatType: detail.vatType ?? "",
    };
  });
}

function toApiCollectionReceiptPayload(values: CollectionReceiptFormValues, branchUnitId: number | null | undefined, taxAccounts: ReceiptTaxAccounts): CreateCollectionReceiptDto & { cashAdvanceRefundNo?: string } {
  const syncedValues = syncCollectionReceiptCheckDetails(values);
  const currencyCode = values.currency.trim();
  const exchangeRate = toExchangeRate(values.exchangeRate);
  const totals = calculateCollectionReceiptTotals(syncedValues.lineEntries);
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
      const vatAmount = calculateCollectionReceiptVatAmount(line);
      const ewtAmount = calculateCollectionReceiptCwtAmount(line);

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
        netAmount: calculateCollectionReceiptNetOfVat(line),
        particulars: cleanOptional(line.particulars) ?? cleanOptional(line.collectionType),
        partyCode: cleanOptional(line.partyCode),
        partyName: cleanOptional(line.partyName) ?? cleanOptional(line.customerName),
        referenceNo: cleanOptional(line.referenceNo),
        billingId: cleanOptional(line.billingId),
        billingInvoiceId: cleanOptional(line.billingInvoiceId),
        billingStatementId: cleanOptional(line.billingStatementId),
        salesInvoiceId: cleanOptional(line.salesInvoiceId),
        serviceInvoiceId: cleanOptional(line.serviceInvoiceId),
        responsibilityCenter: cleanOptional(line.responsibilityCenter),
        totalReceived: calculateCollectionReceiptTotalReceived(line),
        vatAmount,
        vatPercent: toNumber(line.vatPercent),
        vatType: cleanOptional(line.vatType),
      };
    }),
    discountAmount: syncedValues.discountAmount ?? 0,
    documentDate: syncedValues.receiptDate,
    dueDate: syncedValues.receiptDate,
    ewtAmount: roundCollectionReceiptAmount(totals.ewt),
    exchangeRate,
    grossAmount: roundCollectionReceiptAmount(totals.grossReceipt),
    journalEntries: createCollectionReceiptJournalEntries(syncedValues, currencyCode, exchangeRate, referenceNo, taxAccounts),
    netAmount: roundCollectionReceiptAmount(Math.max(totals.grossReceipt - totals.vat, 0)),
    paymentId: cleanOptional(syncedValues.paymentId),
    isMultiCheckNumber: Boolean(syncedValues.isMultiCheckNumber),
    fromBank: cleanOptional(syncedValues.fromBank),
    toBank: cleanOptional(syncedValues.toBank),
    toAccountNo: cleanOptional(syncedValues.toAccountNo),
    receivableAccountCode: syncedValues.settlementAccountCode?.trim() || "",
    receivableAccountTitle: syncedValues.settlementAccountTitle?.trim() || "",
    receiptNo: cleanOptional(syncedValues.receiptNo),
    referenceNo,
    cashAdvanceRefundNo: syncedValues.cashAdvanceRefundNo || undefined,
    remarks: cleanOptional(syncedValues.remarks),
    transactionNo: cleanOptional(syncedValues.transactionNo || syncedValues.receiptNo),
    vatAmount: roundCollectionReceiptAmount(totals.vat),
    wvatAmount: 0,
  };
}

function createCollectionReceiptJournalEntries(
  values: CollectionReceiptFormValues,
  currencyCode: string,
  exchangeRate: number,
  fallbackReferenceNo: string | null,
  taxAccounts: ReceiptTaxAccounts,
): CollectionReceiptJournalEntryDto[] {
  return createCollectionReceiptAccountingRows(values.lineEntries, {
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
    referenceType: "CR",
    refNo: cleanOptional(entry.referenceNo) ?? fallbackReferenceNo,
    responsibilityCenter: cleanOptional(entry.responsibilityCenter),
    vatType: cleanOptional(entry.vatType),
  }));
}

function createFormValuesFromRecord(record: CollectionReceiptRecord): CollectionReceiptFormValues {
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

function mapStatusFromApi(value: CollectionReceiptResponseDtoStatus): CollectionReceiptStatus {
  return StatusFromApi[value] ?? "Draft";
}

function mapStatusToApi(value: CollectionReceiptStatus): UpdateCollectionReceiptStatusDto["status"] {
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

/** Copy From source ids returned on each Collection Receipt line. */
function pickCollectionReceiptSourceLinks(detail: object) {
  const links = detail as Partial<Record<"billingId" | "billingInvoiceId" | "billingStatementId" | "salesInvoiceId" | "serviceInvoiceId", string | null>>;
  return {
    billingId: links.billingId ?? undefined,
    billingInvoiceId: links.billingInvoiceId ?? undefined,
    billingStatementId: links.billingStatementId ?? undefined,
    salesInvoiceId: links.salesInvoiceId ?? undefined,
    serviceInvoiceId: links.serviceInvoiceId ?? undefined,
  };
}
