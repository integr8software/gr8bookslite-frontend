import { fetchReceiptTaxAccounts, type ReceiptTaxAccounts } from "@gr8books/frontend/products/books/data/cash-receipts/ReceiptTaxAccountsData";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import {
  provisionalReceiptControllerCreateV1,
  provisionalReceiptControllerFindAllV1,
  provisionalReceiptControllerFindOneV1,
  provisionalReceiptControllerUpdateStatusV1,
  provisionalReceiptControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/provisional-receipt/provisional-receipt";
import type {
  CreateProvisionalReceiptDto,
  ProvisionalReceiptJournalEntryDto,
  ProvisionalReceiptControllerFindAllV1Params,
  ProvisionalReceiptResponseDto,
  ProvisionalReceiptResponseDtoStatus,
  UpdateProvisionalReceiptStatusDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  createProvisionalReceiptAccountingRows,
  calculateProvisionalReceiptCwtAmount,
  calculateProvisionalReceiptNetOfVat,
  calculateProvisionalReceiptTotalReceived,
  calculateProvisionalReceiptTotals,
  calculateProvisionalReceiptVatAmount,
  syncProvisionalReceiptCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipts/provisional-receipt/ProvisionalReceiptData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  ProvisionalReceiptFormValues,
  ProvisionalReceiptRecord,
  ProvisionalReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipts/provisional-receipt/ProvisionalReceiptTypes";
import { isCashPaymentClassification, toPaymentTypeClassificationLabel } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";

export type ProvisionalReceiptListData = Awaited<ReturnType<typeof provisionalReceiptControllerFindAllV1>>;
export type ProvisionalReceiptNumberSuggestion = { transactionNo: string };

type ProvisionalReceiptListQuery = {
  amountFrom?: number | null;
  amountTo?: number | null;
  branchUnitId?: number | null;
  documentDateFrom?: string | null;
  documentDateTo?: string | null;
  limit?: number;
  page?: number;
  search?: string | null;
  sortBy?: ProvisionalReceiptControllerFindAllV1Params["sortBy"];
  sortDirection?: ProvisionalReceiptControllerFindAllV1Params["sortDirection"];
  status?: ProvisionalReceiptStatus | "all" | null;
};

const StatusFromApi: Record<string, ProvisionalReceiptStatus> = {
  CANCELLED: "Cancelled",
  DISAPPROVED: "Disapproved",
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  POSTED: "Posted",
};

const StatusToApi: Record<ProvisionalReceiptStatus, UpdateProvisionalReceiptStatusDto["status"]> = {
  Cancelled: "CANCELLED",
  Disapproved: "DISAPPROVED",
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
};

export async function fetchProvisionalReceipts(query: ProvisionalReceiptListQuery = {}): Promise<ProvisionalReceiptListData> {
  return provisionalReceiptControllerFindAllV1(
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

export async function fetchProvisionalReceipt(
  id: string,
  query: Pick<ProvisionalReceiptListQuery, "branchUnitId"> = {},
): Promise<ProvisionalReceiptRecord> {
  const response = await provisionalReceiptControllerFindOneV1(id, cleanQueryParams({ branchUnitId: query.branchUnitId }));

  return mapApiProvisionalReceipt(response.receipt);
}

export async function fetchProvisionalReceiptNumberSuggestion(branchUnitId?: number | null): Promise<ProvisionalReceiptNumberSuggestion> {
  return { transactionNo: await fetchTransactionNumberPreview("PVR", branchUnitId) };
}

export async function createProvisionalReceipt(
  values: ProvisionalReceiptFormValues,
  branchUnitId?: number | null,
): Promise<ProvisionalReceiptRecord> {
  const response = await provisionalReceiptControllerCreateV1(toApiProvisionalReceiptPayload(values, branchUnitId, await fetchReceiptTaxAccounts()));

  return mapApiProvisionalReceipt(response.receipt);
}

export async function updateProvisionalReceipt(
  record: ProvisionalReceiptRecord,
  branchUnitId?: number | null,
): Promise<ProvisionalReceiptRecord> {
  const response = await provisionalReceiptControllerUpdateV1(
    record.id,
    { ...toApiProvisionalReceiptPayload(record.formValues ?? createFormValuesFromRecord(record), branchUnitId, await fetchReceiptTaxAccounts()), transactionNo: record.transactionNo ?? record.receiptNo },
  );

  return mapApiProvisionalReceipt(response.receipt);
}

export async function updateProvisionalReceiptStatus(input: {
  recordId: string;
  status: ProvisionalReceiptStatus;
}): Promise<ProvisionalReceiptRecord> {
  const response = await provisionalReceiptControllerUpdateStatusV1(input.recordId, {
    status: mapStatusToApi(input.status),
  });

  return mapApiProvisionalReceipt(response.receipt);
}

export function mapApiProvisionalReceipt(receipt: ProvisionalReceiptResponseDto): ProvisionalReceiptRecord {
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
    temporaryId: (receipt as ProvisionalReceiptResponseDto & { temporaryId?: string | null }).temporaryId ?? null,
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

function createFormValuesFromApi(receipt: ProvisionalReceiptResponseDto): ProvisionalReceiptFormValues {
  return {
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

function createLineEntriesFromApi(receipt: ProvisionalReceiptResponseDto): ProvisionalReceiptFormValues["lineEntries"] {
  const revenueEntries = // Each line posts settlement, CWT, Output VAT then its revenue credit: the revenue is the credit not followed by another credit.
  receipt.journalEntries.filter((entry, index, entries) => entry.credit > 0 && !(entries[index + 1]?.credit > 0));
  return receipt.details.map((detail, index) => {
    const accountEntry = revenueEntries[index];
    const debit = detail.grossAmount;
    const credit = detail.grossAmount;

    return {
      accountCode: accountEntry?.accountCode ?? "",
      accountTitle: accountEntry?.accountTitle ?? "",
      bankName: receipt.bankName ?? "",
      checkDate: detail.checkDate ?? "",
      checkNo: detail.checkNo ?? "",
      collectionType: detail.description,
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

function toApiProvisionalReceiptPayload(values: ProvisionalReceiptFormValues, branchUnitId: number | null | undefined, taxAccounts: ReceiptTaxAccounts): CreateProvisionalReceiptDto {
  const syncedValues = syncProvisionalReceiptCheckDetails(values);
  const currencyCode = values.currency.trim();
  const exchangeRate = toExchangeRate(values.exchangeRate);
  const totals = calculateProvisionalReceiptTotals(syncedValues.lineEntries);
  const referenceNo = cleanOptional(syncedValues.referenceNo);

  return {
    billToName: cleanOptional(syncedValues.customerName),
    branchUnitId: branchUnitId ?? undefined,
    currency: currencyCode,
    customerCode: syncedValues.partyCode.trim(),
    customerName: syncedValues.customerName.trim(),
    details: syncedValues.lineEntries.map((line, index) => {
      const grossReceipt = toNumber(line.grossReceipt);
      const vatAmount = calculateProvisionalReceiptVatAmount(line);
      const ewtAmount = calculateProvisionalReceiptCwtAmount(line);

      return {
        cwtCode: cleanOptional(line.cwtCode),
        cwtPercent: toNumber(line.cwtPercent),
        description: line.collectionType.trim(),
        ewtAmount,
        grossAmount: grossReceipt,
        lineNumber: index + 1,
        checkNo: cleanOptional(line.checkNo),
        checkDate: cleanOptional(line.checkDate),
        netAmount: calculateProvisionalReceiptNetOfVat(line),
        particulars: cleanOptional(line.particulars) ?? cleanOptional(line.collectionType),
        partyCode: cleanOptional(line.partyCode),
        partyName: cleanOptional(line.partyName) ?? cleanOptional(line.customerName),
        referenceNo: cleanOptional(line.referenceNo),
        responsibilityCenter: cleanOptional(line.responsibilityCenter),
        totalReceived: calculateProvisionalReceiptTotalReceived(line),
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
    journalEntries: createProvisionalReceiptJournalEntries(syncedValues, currencyCode, exchangeRate, referenceNo, taxAccounts),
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
    serviceInvoiceId: cleanOptional(syncedValues.serviceInvoiceId),
    remarks: cleanOptional(syncedValues.remarks),
    transactionNo: cleanOptional(syncedValues.transactionNo || syncedValues.receiptNo),
    vatAmount: totals.vat,
    wvatAmount: 0,
  };
}

function createProvisionalReceiptJournalEntries(
  values: ProvisionalReceiptFormValues,
  currencyCode: string,
  exchangeRate: number,
  fallbackReferenceNo: string | null,
  taxAccounts: ReceiptTaxAccounts,
): ProvisionalReceiptJournalEntryDto[] {
  return createProvisionalReceiptAccountingRows(values.lineEntries, {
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
    referenceType: "PVR",
    refNo: cleanOptional(entry.referenceNo) ?? fallbackReferenceNo,
    responsibilityCenter: cleanOptional(entry.responsibilityCenter),
    vatType: cleanOptional(entry.vatType),
  }));
}

function createFormValuesFromRecord(record: ProvisionalReceiptRecord): ProvisionalReceiptFormValues {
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

function mapStatusFromApi(value: ProvisionalReceiptResponseDtoStatus): ProvisionalReceiptStatus {
  return StatusFromApi[value] ?? "Draft";
}

function mapStatusToApi(value: ProvisionalReceiptStatus): UpdateProvisionalReceiptStatusDto["status"] {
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
