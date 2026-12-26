import { toVoucherLineEntryId } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-voucher/CashVoucherApi";
import {
  type PaymentVoucherLineSource,
  isPaymentVoucherSourceModule,
  readPaymentVoucherLineSource,
  toPaymentVoucherLineSourcePayload,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import type { CashAdvanceReleaseConfirmationDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import {
  disbursementVoucherControllerCreateV1,
  disbursementVoucherControllerFindAllV1,
  disbursementVoucherControllerFindOneV1,
  disbursementVoucherControllerRemoveV1,
  disbursementVoucherControllerUpdatePutV1,
  disbursementVoucherControllerUpdateStatusV1,
} from "@gr8books/frontend/shared/generated/api/disbursement-voucher/disbursement-voucher";
import type {
  CreateDisbursementVoucherDto,
  CreateDisbursementVoucherDtoStatus,
  DisbursementVoucherControllerFindAllV1Params,
  DisbursementVoucherListResponseDto,
  DisbursementVoucherRecordResponseDto,
  DisbursementVoucherSingleResponseDto,
  UpdateDisbursementVoucherDto,
  UpdateDisbursementVoucherDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { findEwtTaxId, resolvePurchaseInputVatTaxId } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type {
  DisbursementLineEntry,
  DisbursementVoucherRecord,
  DisbursementVoucherStatus,
  DisbursementVoucherPaymentDetails,
  DisbursementAttachment,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";

type ApiDisbursementVoucherStatus = CreateDisbursementVoucherDtoStatus | UpdateDisbursementVoucherDtoStatus | string;
type ApiDisbursementVoucherLineAmountSource = Partial<DisbursementLineEntry> &
  Partial<Record<keyof PaymentVoucherLineSource, string | null>> & {
  accountTitle?: string;
  generatedKind?: string | null;
  disburseAmount?: number;
  grossAmount?: number;
  netAmount?: number;
  netOfVatAmount?: number;
  vatCode?: string;
  vatPercent?: number;
  vatAmount?: number;
  atcCode?: string;
  atcTreatment?: string;
  atcPercent?: number;
  atcAmount?: number;
  atcRate?: number;
  sourceReferenceNo?: string | null;
  netPayableAmount?: number;
};

export type FetchDisbursementVoucherListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  partyCode?: string;
  startDate?: string;
  endDate?: string;
  amountFrom?: number;
  amountTo?: number;
  branchUnitId?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

type MappedDisbursementVoucherListResponse = Omit<DisbursementVoucherListResponseDto, "data"> & {
  data: DisbursementVoucherRecord[];
};

export async function fetchDisbursementVoucherList(
  params?: FetchDisbursementVoucherListParams,
): Promise<MappedDisbursementVoucherListResponse> {
  const response = await disbursementVoucherControllerFindAllV1({
    ...params,
    status: params?.status && params.status !== "all" ? mapDisbursementVoucherStatusToApi(params.status) : params?.status,
  } as DisbursementVoucherControllerFindAllV1Params);

  return {
    ...response,
    data: response.data.map(mapDisbursementVoucherRecordFromApi),
  };
}

export async function fetchDisbursementVoucherById(id: string): Promise<DisbursementVoucherRecord> {
  const response = await disbursementVoucherControllerFindOneV1(id);
  return mapDisbursementVoucherRecordFromApi(response.data);
}

export async function fetchNextDisbursementVoucherTransactionNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumberPreview("DV", branchUnitId);
}

export async function createDisbursementVoucherApi(payload: {
  branchUnitId?: number;
  partyId?: string;
  partyCode: string;
  partyName: string;
  creditAccountId?: string;
  creditAccountCode?: string;
  voucherNo?: string;
  voucherDate: string;
  paymentDueDate?: string;
  referenceNo?: string;
  cashAdvanceReimbursementId?: string;
  /** Fund this voucher establishes or increases (Copy From Fund). */
  fundId?: string;
  fundSourcePurpose?: "ESTABLISHMENT" | "INCREASE";
  voucherReferenceNo?: string;
  invoiceReferenceNo?: string;
  paymentMethod?: string;
  paymentDetails?: DisbursementVoucherPaymentDetails;
  attachments?: DisbursementAttachment[];
  disbursementType?: string;
  costCenter?: string;
  projectCode?: string;
  projectName?: string;
  preparedBy?: string;
  currency?: string;
  exchangeRate?: string | number;
  amount?: string | number;
  remarks?: string;
  status?: DisbursementVoucherStatus;
  cashAdvanceReleaseConfirmation?: CashAdvanceReleaseConfirmationDto;
  details: DisbursementLineEntry[];
}, taxCodes: AlphanumericTaxCode[] = []): Promise<DisbursementVoucherRecord> {
  const details = getDisbursementVoucherPayloadDetails(payload.details, payload.status);
  const journalEntries = getDisbursementVoucherPayloadJournalEntries(details, payload.status, payload.currency, payload.exchangeRate);
  const { details: _frontendDetails, voucherDate: _voucherDate, ...payloadWithoutDetails } = payload;
  void _frontendDetails;
  void _voucherDate;
  const transformedPayload: CreateDisbursementVoucherDto = {
    ...payloadWithoutDetails,
    transactionNo: payload.voucherNo,
    documentDate: payload.voucherDate,
    amount: payload.amount === undefined ? undefined : Number(payload.amount),
    details: details.map((detail, index) => ({
      id: detail.id,
      lineNumber: index + 1,
      accountCode: detail.accountCode,
      accountTitle: detail.accountName,
      disbursementTypeSnapshot: detail.disbursementType || "",
      disbursementTypeId: detail.disbursementTypeId || undefined,
      particulars: detail.particulars || detail.remarks || "",
      debit: detail.debit,
      credit: detail.credit,
      grossAmount: detail.taxDetails?.grossAmount ?? detail.debit,
      netOfVatAmount: detail.taxDetails?.netAmount ?? detail.debit,
      vatType: detail.taxDetails?.vatType ?? detail.vatType ?? "",
      vatTypeId: resolvePurchaseInputVatTaxId(taxCodes, detail.vatTypeId, detail.taxDetails?.vatCode ?? ""),
      vatCode: detail.taxDetails?.vatCode ?? "",
      vatPercent: detail.taxDetails?.vatPercent ?? 0,
      vatAmount: detail.taxDetails?.vatAmount ?? 0,
      atcCode: detail.taxDetails?.atcCode ?? detail.atcCode ?? "",
      atcId: Number(detail.atcId || findEwtTaxId(taxCodes, detail.taxDetails?.atcCode ?? detail.atcCode ?? "")) || undefined,
      atcTreatment: detail.taxDetails?.atcTreatment ?? "None",
      atcRate: detail.taxDetails?.atcPercent ?? 0,
      atcAmount: detail.taxDetails?.atcAmount ?? 0,
      netPayableAmount: detail.taxDetails?.amount ?? detail.debit,
      partyCode: detail.partyCode || payload.partyCode,
      partyName: detail.partyName || payload.partyName,
      responsibilityCenter: detail.responsibilityCenter || "",
      responsibilityCenterId: detail.responsibilityCenterId,
      ...toPaymentVoucherLineSourcePayload(detail.source),
      requestForPaymentScheduleId: detail.requestForPaymentScheduleId ?? null,
      checkDate: cleanOptional(detail.checkDate),
      checkNo: detail.checkNo,
      checkStatus: detail.checkStatus,
    })),
    ...(journalEntries ? { journalEntries } : {}),
    exchangeRate: payload.exchangeRate === undefined ? undefined : Number(payload.exchangeRate),
    status: payload.status ? (mapDisbursementVoucherStatusToApi(payload.status) as CreateDisbursementVoucherDtoStatus) : undefined,
  };

  const response = await disbursementVoucherControllerCreateV1(transformedPayload);
  return mapDisbursementVoucherResponseFromApi(response);
}

export async function updateDisbursementVoucherApi(
  id: string,
  payload: Partial<{
    branchUnitId?: number;
    partyId?: string;
    partyCode: string;
    partyName: string;
    creditAccountId?: string;
    creditAccountCode?: string;
    voucherDate: string;
    paymentDueDate?: string;
    referenceNo?: string;
    cashAdvanceReimbursementId?: string;
    /** Fund this voucher establishes or increases (Copy From Fund). */
    fundId?: string;
    fundSourcePurpose?: "ESTABLISHMENT" | "INCREASE";
    voucherReferenceNo?: string;
    invoiceReferenceNo?: string;
    paymentMethod?: string;
    paymentDetails?: DisbursementVoucherPaymentDetails;
    attachments?: DisbursementAttachment[];
    disbursementType?: string;
    costCenter?: string;
    projectCode?: string;
    projectName?: string;
    preparedBy?: string;
    currency?: string;
    exchangeRate?: string | number;
    amount?: string | number;
    remarks?: string;
    status?: DisbursementVoucherStatus;
    cashAdvanceReleaseConfirmation?: CashAdvanceReleaseConfirmationDto;
    details?: DisbursementLineEntry[];
  }>,
  taxCodes: AlphanumericTaxCode[] = [],
): Promise<DisbursementVoucherRecord> {
  const details = payload.details ? getDisbursementVoucherPayloadDetails(payload.details, payload.status) : undefined;
  const journalEntries = details ? getDisbursementVoucherPayloadJournalEntries(details, payload.status, payload.currency, payload.exchangeRate) : undefined;
  const { details: _frontendDetails, voucherDate: _voucherDate, ...payloadWithoutDetails } = payload;
  void _frontendDetails;
  void _voucherDate;
  const transformedPayload: UpdateDisbursementVoucherDto = {
    ...payloadWithoutDetails,
    documentDate: payload.voucherDate,
    amount: payload.amount === undefined ? undefined : Number(payload.amount),
    ...(details
      ? {
          details: details.map((detail, index) => ({
            id: detail.id,
            lineNumber: index + 1,
            accountCode: detail.accountCode,
            accountTitle: detail.accountName,
            disbursementTypeSnapshot: detail.disbursementType || "",
            disbursementTypeId: detail.disbursementTypeId || undefined,
            particulars: detail.particulars || detail.remarks || "",
            debit: detail.debit,
            credit: detail.credit,
            grossAmount: detail.taxDetails?.grossAmount ?? detail.debit,
            netOfVatAmount: detail.taxDetails?.netAmount ?? detail.debit,
            vatType: detail.taxDetails?.vatType ?? detail.vatType ?? "",
            vatTypeId: resolvePurchaseInputVatTaxId(taxCodes, detail.vatTypeId, detail.taxDetails?.vatCode ?? ""),
            vatCode: detail.taxDetails?.vatCode ?? "",
            vatPercent: detail.taxDetails?.vatPercent ?? 0,
            vatAmount: detail.taxDetails?.vatAmount ?? 0,
            atcCode: detail.taxDetails?.atcCode ?? detail.atcCode ?? "",
            atcId: Number(detail.atcId || findEwtTaxId(taxCodes, detail.taxDetails?.atcCode ?? detail.atcCode ?? "")) || undefined,
            atcTreatment: detail.taxDetails?.atcTreatment ?? "None",
            atcRate: detail.taxDetails?.atcPercent ?? 0,
            atcAmount: detail.taxDetails?.atcAmount ?? 0,
            netPayableAmount: detail.taxDetails?.amount ?? detail.debit,
            partyCode: detail.partyCode || payload.partyCode,
            partyName: detail.partyName || payload.partyName,
            responsibilityCenter: detail.responsibilityCenter || "",
            responsibilityCenterId: detail.responsibilityCenterId,
            ...toPaymentVoucherLineSourcePayload(detail.source),
            requestForPaymentScheduleId: detail.requestForPaymentScheduleId ?? null,
            checkDate: cleanOptional(detail.checkDate),
            checkNo: detail.checkNo,
            checkStatus: detail.checkStatus,
          })),
          ...(journalEntries ? { journalEntries } : {}),
        }
      : {}),
    exchangeRate: payload.exchangeRate === undefined ? undefined : Number(payload.exchangeRate),
    status: payload.status ? (mapDisbursementVoucherStatusToApi(payload.status) as UpdateDisbursementVoucherDtoStatus) : undefined,
  };

  const response = await disbursementVoucherControllerUpdatePutV1(id, transformedPayload);
  return mapDisbursementVoucherResponseFromApi(response);
}

export async function updateDisbursementVoucherStatusApi(
  id: string,
  status: DisbursementVoucherStatus,
  reason?: string,
): Promise<DisbursementVoucherRecord> {
  const response = await disbursementVoucherControllerUpdateStatusV1(id, {
    status: mapDisbursementVoucherStatusToApi(status),
    reason,
  });
  return mapDisbursementVoucherResponseFromApi(response);
}

export async function deleteDisbursementVoucherApi(id: string): Promise<void> {
  await disbursementVoucherControllerRemoveV1(id);
}

function mapDisbursementVoucherResponseFromApi(response: DisbursementVoucherSingleResponseDto): DisbursementVoucherRecord {
  return mapDisbursementVoucherRecordFromApi(response.data);
}

function mapDisbursementVoucherRecordFromApi(record: DisbursementVoucherRecordResponseDto): DisbursementVoucherRecord {
  const rawRecord = record as DisbursementVoucherRecordResponseDto & {
    disburseAmount?: number;
    lineEntries?: ApiDisbursementVoucherLineAmountSource[];
    details?: ApiDisbursementVoucherLineAmountSource[];
  };
  const rawDetails = (rawRecord.details ?? rawRecord.lineEntries ?? []) as ApiDisbursementVoucherLineAmountSource[];
  const displayAmount = getDisbursementVoucherDisplayGrossAmount(record);
  const sourceDetails = rawDetails.filter((detail) => !isGeneratedDisbursementVoucherApiLine(detail));
  const computedDisburseAmount = sourceDetails.reduce((sum, detail) => sum + getDisbursementVoucherApiLineDisburseAmount(detail), 0);
  const disburseAmount =
    rawRecord.disburseAmount != null && Number(rawRecord.disburseAmount) > 0
      ? roundDisbursementVoucherApiAmount(Number(rawRecord.disburseAmount))
      : computedDisburseAmount > 0
        ? roundDisbursementVoucherApiAmount(computedDisburseAmount)
        : record.amount || displayAmount;
  return {
    ...record,
    branchUnitId: record.branchUnitId,
    transactionId: record.id,
    lineEntries: rawDetails.map((detail, index) => ({
      id: detail.id ? toVoucherLineEntryId(detail) : `line-${index + 1}`,
      disbursementType: (detail as typeof detail & { disbursementType?: string | null; disbursementTypeSnapshot?: string | null }).disbursementType?.trim()
        || (detail as typeof detail & { disbursementTypeSnapshot?: string | null }).disbursementTypeSnapshot?.trim() || undefined,
      disbursementTypeId: detail.disbursementTypeId ?? undefined,
      accountCode: detail.accountCode ?? "",
      accountName: detail.accountName || detail.accountTitle || "",
      checkDate: detail.checkDate ?? undefined,
      checkNo: detail.checkNo ?? undefined,
      checkStatus: detail.checkStatus ?? undefined,
      partyCode: detail.partyCode ?? undefined,
      partyName: detail.partyName ?? undefined,
      responsibilityCenter: detail.responsibilityCenter ?? undefined,
      responsibilityCenterId: detail.responsibilityCenterId ?? undefined,
      refId: detail.sourceReferenceNo ?? undefined,
      source: readPaymentVoucherLineSource(detail),
      requestForPaymentScheduleId: detail.requestForPaymentScheduleId ?? undefined,
      vatType: detail.vatType ?? undefined,
      vatTypeId: detail.vatTypeId == null ? undefined : String(detail.vatTypeId),
      atcCode: detail.atcCode ?? undefined,
      atcId: detail.atcId == null ? undefined : String(detail.atcId),
      particulars: detail.particulars ?? "",
      remarks: detail.remarks ?? undefined,
      debit: Number(detail.debit || 0),
      credit: Number(detail.credit || 0),
      taxRate: "",
      taxDetails: {
        code: detail.vatCode ?? detail.taxDetails?.code ?? "",
        name: detail.vatType ?? detail.taxDetails?.name ?? "",
        responsibilityCenter: detail.responsibilityCenter ?? detail.taxDetails?.responsibilityCenter ?? "",
        refId: detail.sourceReferenceNo ?? detail.taxDetails?.refId ?? "",
        vatType: detail.vatType ?? detail.taxDetails?.vatType ?? "",
        grossAmount: detail.grossAmount ?? detail.taxDetails?.grossAmount ?? Number(detail.debit || 0),
        netAmount: detail.netOfVatAmount ?? detail.netAmount ?? detail.taxDetails?.netAmount ?? Number(detail.debit || 0),
        vatCode: detail.vatCode ?? detail.taxDetails?.vatCode ?? "",
        vatPercent: detail.vatPercent ?? detail.taxDetails?.vatPercent ?? 0,
        vatAmount: detail.vatAmount ?? detail.taxDetails?.vatAmount ?? 0,
        atcCode: detail.atcCode ?? detail.atcCode ?? detail.taxDetails?.atcCode ?? "",
        atcTreatment: detail.atcTreatment as DisbursementLineEntry["taxDetails"]["atcTreatment"] ?? "None",
        atcPercent: detail.atcRate ?? detail.atcPercent ?? detail.taxDetails?.atcPercent ?? 0,
        atcAmount: detail.atcAmount ?? detail.atcAmount ?? detail.taxDetails?.atcAmount ?? 0,
        amount: getDisbursementVoucherApiLineDisburseAmount(detail),
      },
      status: Number(detail.debit || 0) === Number(detail.credit || 0) ? "Balanced" : "Pending",
    })),
    exchangeRate: String(record.exchangeRate ?? "1.00"),
    amount: displayAmount,
    disburseAmount,
    costCenter: record.costCenter ?? "",
    paymentMethod: record.paymentMethod ?? "",
    disbursementType: (record.details[0] as unknown as { disbursementType?: string | null; disbursementTypeSnapshot?: string | null } | undefined)?.disbursementType
      ?? (record.details[0] as unknown as { disbursementTypeSnapshot?: string | null } | undefined)?.disbursementTypeSnapshot
      ?? "",
    currency: record.currency ?? "PHP",
    paymentDetails: (record.paymentDetails as DisbursementVoucherPaymentDetails | null | undefined) ?? createEmptyPaymentDetails(),
    attachments: (record.attachments as DisbursementAttachment[] | null | undefined) ?? [],
    taxRate: "0%",
    taxDetails: createApiTaxDetails(displayAmount),
    history: [],
    status: mapDisbursementVoucherStatusFromApi(record.status),
    journalEntryNo: record.journalEntryNo ?? null,
    sourceModule: isPaymentVoucherSourceModule(record.sourceModule) ? record.sourceModule : "",
    cashAdvanceReimbursementId: record.cashAdvanceReimbursementId ?? undefined,
    fundId: record.fundId ?? undefined,
    fundSourcePurpose: record.fundSourcePurpose ?? undefined,
    voucherReferenceNo: record.voucherReferenceNo ?? "",
    invoiceReferenceNo: record.invoiceReferenceNo ?? "",
    voucherDate: record.documentDate,
    temporaryTransactionNo: record.temporaryTransactionNo,
    paymentDueDate: record.paymentDueDate ?? record.documentDate,
    projectName: record.projectName ?? "",
    preparedBy: record.preparedBy ?? "",
    remarks: record.remarks ?? "",
    createdBy: record.createdBy ?? undefined,
    updatedBy: record.updatedBy ?? undefined,
    updatedAt: record.updatedAt ?? undefined,
  };
}

function createEmptyPaymentDetails(): DisbursementVoucherPaymentDetails {
  return {
    bankAccountCode: "",
    bankAccountName: "",
    bankAccountNo: "",
    bankAccountTitle: "",
    bankBranch: "",
    bankName: "",
    checkDate: "",
    checkNo: "",
    checkStatus: "",
    isMultiCheckNumber: false,
    payee: "",
    paymentReferenceNo: "",
    transferAccountName: "",
    transferAccountNo: "",
    transferToBank: "",
    transferTo: "",
  };
}

function createApiTaxDetails(amount: number) {
  return {
    code: "",
    name: "",
    responsibilityCenter: "",
    refId: "",
    vatType: "",
    grossAmount: amount,
    netAmount: amount,
    vatCode: "",
    vatPercent: 0,
    vatAmount: 0,
    atcCode: "",
    atcPercent: 0,
    atcAmount: 0,
    amount,
  };
}

function getDisbursementVoucherDisplayGrossAmount(record: DisbursementVoucherRecordResponseDto) {
  const rawRecord = record as DisbursementVoucherRecordResponseDto & {
    lineEntries?: ApiDisbursementVoucherLineAmountSource[];
    details?: ApiDisbursementVoucherLineAmountSource[];
  };
  const sourceRows = (rawRecord.lineEntries ?? rawRecord.details ?? []).filter((entry) => !isGeneratedDisbursementVoucherApiLine(entry));
  const grossAmount = sourceRows.reduce((sum, entry) => sum + getDisbursementVoucherApiLineGrossAmount(entry), 0);

  return grossAmount > 0 ? roundDisbursementVoucherApiAmount(grossAmount) : record.amount;
}

function getDisbursementVoucherApiLineGrossAmount(entry: ApiDisbursementVoucherLineAmountSource) {
  const storedGrossAmount = Number(entry.taxDetails?.grossAmount || entry.grossAmount || 0);
  const debitAmount = Number(entry.debit || 0);
  const vatPercent = Number(entry.taxDetails?.vatPercent || entry.vatPercent || 0);

  if (storedGrossAmount > 0 && debitAmount > 0 && vatPercent > 0 && Math.abs(storedGrossAmount - debitAmount) <= 0.01) {
    const netRatio = 1 - vatPercent / 100;

    if (netRatio > 0) {
      return debitAmount / netRatio;
    }
  }

  return storedGrossAmount || debitAmount;
}

function getDisbursementVoucherApiLineDisburseAmount(entry: ApiDisbursementVoucherLineAmountSource): number {
  if (entry.disburseAmount != null && Number(entry.disburseAmount) > 0) {
    return Number(entry.disburseAmount);
  }

  if (entry.taxDetails?.amount != null && Number(entry.taxDetails.amount) > 0) {
    return Number(entry.taxDetails.amount);
  }

  const gross = getDisbursementVoucherApiLineGrossAmount(entry);
  const ewt = Number(entry.taxDetails?.atcAmount || entry.atcAmount || 0);
  const net = gross - ewt;

  if (net > 0) {
    return net;
  }

  return Number(entry.debit || 0);
}

export function isGeneratedDisbursementVoucherApiLine(entry: ApiDisbursementVoucherLineAmountSource) {
  const id = String(entry.id ?? "");
  const debit = Number(entry.debit || 0);
  const credit = Number(entry.credit || 0);

  if (credit > 0 && debit <= 0) {
    return true;
  }

  return (
    id.startsWith("auto-input-vat-") ||
    id.startsWith("auto-ewt-") ||
    Boolean(entry.generatedKind) ||
    id.startsWith("auto-credit-")
  );
}

function roundDisbursementVoucherApiAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function mapDisbursementVoucherStatusFromApi(status: string): DisbursementVoucherStatus {
  const statusMap: Record<string, DisbursementVoucherStatus> = {
    APPROVED: "Posted",
    CANCELLED: "Cancelled",
    CLOSED: "Closed",
    DISAPPROVED: "Disapproved",
    DRAFT: "Draft",
    FOR_APPROVAL: "For Approval",
    POSTED: "Posted",
  };

  return statusMap[status] ?? (status as DisbursementVoucherStatus);
}

function mapDisbursementVoucherStatusToApi(status: string): ApiDisbursementVoucherStatus {
  const statusMap: Record<string, ApiDisbursementVoucherStatus> = {
    Cancelled: "CANCELLED",
    Closed: "CLOSED",
    Disapproved: "DISAPPROVED",
    Draft: "DRAFT",
    "For Approval": "FOR_APPROVAL",
    Open: "DRAFT",
    Posted: "POSTED",
  };

  return statusMap[status] ?? (status as ApiDisbursementVoucherStatus);
}

function getDisbursementVoucherPayloadDetails(details: DisbursementLineEntry[], status?: DisbursementVoucherStatus) {
  if (status === "Draft" || status === "Open" || !status) {
    return details.filter(disbursementVoucherLineEntryHasData);
  }

  return details;
}

function getDisbursementVoucherPayloadJournalEntries(
  details: DisbursementLineEntry[],
  status?: DisbursementVoucherStatus,
  currency?: string,
  exchangeRate?: string | number,
): CreateDisbursementVoucherDto["journalEntries"] | undefined {
  if (status === "Draft" || status === "Open" || !status) {
    return undefined;
  }

  const currencyCode = cleanOptional(currency) ?? "PHP";
  const effectiveExchangeRate = Number(exchangeRate ?? 1) || 1;

  return details.filter(disbursementVoucherLineEntryHasData).map((detail, index) => ({
    lineNumber: index + 1,
    accountCode: detail.accountCode,
    accountTitle: detail.accountName,
    currencyCode,
    exchangeRate: effectiveExchangeRate,
    particulars: detail.particulars || detail.remarks || "",
    debit: Number(detail.debit || 0),
    credit: Number(detail.credit || 0),
    vatType: detail.taxDetails?.vatType ?? detail.vatType ?? "",
    atcCode: detail.taxDetails?.atcCode ?? detail.atcCode ?? "",
    partyCode: detail.partyCode ?? "",
    partyName: detail.partyName ?? "",
    responsibilityCenter: detail.responsibilityCenter ?? "",
    responsibilityCenterId: detail.responsibilityCenterId,
    refNo: detail.refId ?? "",
  }));
}

function disbursementVoucherLineEntryHasData(detail: DisbursementLineEntry) {
  return (
    detail.accountCode.trim() !== "" ||
    detail.accountName.trim() !== "" ||
    (detail.checkDate ?? "").trim() !== "" ||
    (detail.checkNo ?? "").trim() !== "" ||
    (detail.checkStatus ?? "").trim() !== "" ||
    (detail.partyCode ?? "").trim() !== "" ||
    (detail.partyName ?? "").trim() !== "" ||
    (detail.responsibilityCenter ?? "").trim() !== "" ||
    (detail.refId ?? "").trim() !== "" ||
    (detail.vatType ?? "").trim() !== "" ||
    (detail.atcCode ?? "").trim() !== "" ||
    (detail.particulars ?? detail.remarks ?? "").trim() !== "" ||
    Number(detail.debit || 0) > 0 ||
    Number(detail.credit || 0) > 0 ||
    detail.taxRate !== "0%"
  );
}

function cleanOptional(value?: string | null) {
  const trimmed = value?.trim();

  return trimmed ? trimmed : undefined;
}

