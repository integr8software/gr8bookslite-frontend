import {
  isPaymentVoucherSourceModule,
  readPaymentVoucherLineSource,
  toPaymentVoucherLineSourcePayload,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/PaymentVoucherSource";
import type { CashAdvanceReleaseConfirmationDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  cashVoucherControllerCreateV1,
  cashVoucherControllerFindAllV1,
  cashVoucherControllerFindOneV1,
  cashVoucherControllerGetDefaultAccountsV1,
  cashVoucherControllerRemoveV1,
  cashVoucherControllerUpdatePutV1,
  cashVoucherControllerUpdateStatusV1,
} from "@gr8books/frontend/shared/generated/api/cash-voucher/cash-voucher";
import type {
  CashVoucherControllerFindAllV1Params,
  CashVoucherDefaultAccountsResponseDto,
  CashVoucherListResponseDto,
  CashVoucherRecordResponseDto,
  CashVoucherSingleResponseDto,
  CreateCashVoucherDto,
  CreateCashVoucherDtoStatus,
  UpdateCashVoucherDto,
  UpdateCashVoucherDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { fetchPostingAccountLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/charts-of-accounts/ChartOfAccountsLookupApi";
import { fetchResponsibilityCenterLookupOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterLookupApi";
import { fetchPartyLookupOptions } from "@gr8books/frontend/products/books/services/party-management/PartyLookupApi";
import { fetchTransactionNumberPreview } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberPreviewApi";
import { findEwtTaxId, resolvePurchaseInputVatTaxId } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { ResponsibilityCenterLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";
import type {
  CashVoucherLineEntry,
  CashVoucherRecord,
  CashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

type ApiCashVoucherStatus = CreateCashVoucherDtoStatus | UpdateCashVoucherDtoStatus | string;
type ApiCashVoucherLineAmountSource = CashVoucherLineEntry & {
  accountTitle?: string;
  disburseAmount?: number;
  grossAmount?: number;
  atcPercent?: number;
  vatPercent?: number;
};

type FetchCashVoucherListParams = CashVoucherControllerFindAllV1Params;
type FetchCashVoucherListResponse = Omit<CashVoucherListResponseDto, "data"> & { data: CashVoucherRecord[] };

export async function fetchCashVoucherList(params?: FetchCashVoucherListParams): Promise<FetchCashVoucherListResponse> {
  const response = await cashVoucherControllerFindAllV1({
    ...params,
    status: params?.status && params.status !== "all" && params.status !== "All" ? mapCashVoucherStatusToApi(params.status) : undefined,
  });

  return {
    ...response,
    data: response.data.map(mapCashVoucherRecordFromApi),
  };
}

export async function fetchCashVoucherById(id: string): Promise<CashVoucherRecord> {
  const response = await cashVoucherControllerFindOneV1(id);
  return mapCashVoucherResponseFromApi(response);
}

export async function fetchNextCashVoucherTransactionNo(branchUnitId?: number): Promise<string> {
  return fetchTransactionNumberPreview("CV", branchUnitId);
}

export async function fetchCashVoucherPartyOptions(): Promise<AppAdvancedDropdownOption[]> {
  return fetchPartyLookupOptions({ detail: "complete" });
}

export async function fetchCashVoucherAccountOptions(): Promise<AppAdvancedDropdownOption[]> {
  return fetchPostingAccountLookupOptions();
}

export async function fetchCashVoucherDefaultAccounts(): Promise<CashVoucherDefaultAccountsResponseDto> {
  return cashVoucherControllerGetDefaultAccountsV1();
}

export async function fetchCashVoucherResponsibilityCenters(): Promise<{
  costCenters: AppAdvancedDropdownOption[];
  projects: AppAdvancedDropdownOption[];
}> {
  const centers = await fetchResponsibilityCenterLookupOptions();
  const isProject = (rc: ResponsibilityCenterLookupOption) =>
    rc.typeName?.toLowerCase().includes("project") || rc.name?.toLowerCase().includes("project");

  const costCenters = centers
    .filter((rc) => !isProject(rc))
    .map((rc) => ({
      name: rc.name,
      label: rc.code,
      value: rc.name,
      description: rc.typeName || rc.classificationName || "",
      selectedDetails: rc.code,
    }));

  const projects = centers
    .filter((rc) => isProject(rc))
    .map((rc) => ({
      name: rc.name,
      label: rc.code,
      value: rc.name,
    }));

  return { costCenters, projects };
}

export async function createCashVoucherApi(payload: {
  branchUnitId?: number;
  partyId?: string;
  partyCode: string;
  partyName: string;
  creditAccountId?: string;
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
  disbursementType?: string;
  costCenter?: string;
  projectCode?: string;
  projectName?: string;
  preparedBy?: string;
  currency?: string;
  exchangeRate?: string | number;
  amount?: string | number;
  remarks?: string;
  status?: CashVoucherStatus;
  cashAdvanceReleaseConfirmation?: CashAdvanceReleaseConfirmationDto;
  details: CashVoucherLineEntry[];
}, taxCodes: AlphanumericTaxCode[] = []): Promise<CashVoucherRecord> {
  const details = getCashVoucherPayloadDetails(payload.details, payload.status);
  const journalEntries = getCashVoucherPayloadJournalEntries(details, payload.status, payload.currency, payload.exchangeRate);
  const { details: _frontendDetails, voucherDate: _voucherDate, ...payloadWithoutFrontendFields } = payload;
  void _frontendDetails;
  void _voucherDate;
  const transformedPayload: CreateCashVoucherDto = {
    ...payloadWithoutFrontendFields,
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
      checkDate: cleanOptional(detail.checkDate),
      checkNo: detail.checkNo,
      checkStatus: detail.checkStatus,
    })),
    ...(journalEntries ? { journalEntries } : {}),
    exchangeRate: payload.exchangeRate === undefined ? undefined : Number(payload.exchangeRate),
    status: payload.status ? (mapCashVoucherStatusToApi(payload.status) as CreateCashVoucherDtoStatus) : undefined,
  };

  const response = await cashVoucherControllerCreateV1(transformedPayload);
  return mapCashVoucherResponseFromApi(response);
}

export async function updateCashVoucherApi(
  id: string,
  payload: Partial<{
    branchUnitId?: number;
    partyId?: string;
    partyCode: string;
    partyName: string;
    creditAccountId?: string;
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
    disbursementType?: string;
    costCenter?: string;
    projectCode?: string;
    projectName?: string;
    preparedBy?: string;
    currency?: string;
    exchangeRate?: string | number;
    amount?: string | number;
    remarks?: string;
    status?: CashVoucherStatus;
    cashAdvanceReleaseConfirmation?: CashAdvanceReleaseConfirmationDto;
    details?: CashVoucherLineEntry[];
  }>,
  taxCodes: AlphanumericTaxCode[] = [],
): Promise<CashVoucherRecord> {
  const details = payload.details ? getCashVoucherPayloadDetails(payload.details, payload.status) : undefined;
  const journalEntries = details ? getCashVoucherPayloadJournalEntries(details, payload.status, payload.currency, payload.exchangeRate) : undefined;
  const { details: _frontendDetails, voucherDate: _voucherDate, ...payloadWithoutDetails } = payload;
  void _frontendDetails;
  void _voucherDate;
  const transformedPayload: UpdateCashVoucherDto = {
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
            checkDate: cleanOptional(detail.checkDate),
            checkNo: detail.checkNo,
            checkStatus: detail.checkStatus,
          })),
          ...(journalEntries ? { journalEntries } : {}),
        }
      : {}),
    exchangeRate: payload.exchangeRate === undefined ? undefined : Number(payload.exchangeRate),
    status: payload.status ? (mapCashVoucherStatusToApi(payload.status) as UpdateCashVoucherDtoStatus) : undefined,
  };

  const response = await cashVoucherControllerUpdatePutV1(id, transformedPayload);
  return mapCashVoucherResponseFromApi(response);
}

export async function updateCashVoucherStatusApi(id: string, status: CashVoucherStatus, reason?: string): Promise<CashVoucherRecord> {
  const response = await cashVoucherControllerUpdateStatusV1(id, {
    status: mapCashVoucherStatusToApi(status),
    reason,
  });
  return mapCashVoucherResponseFromApi(response);
}

export async function deleteCashVoucherApi(id: string): Promise<void> {
  await cashVoucherControllerRemoveV1(id);
}

function mapCashVoucherResponseFromApi(response: CashVoucherSingleResponseDto): CashVoucherRecord {
  return mapCashVoucherRecordFromApi(response.data);
}

function mapCashVoucherRecordFromApi(record: CashVoucherRecordResponseDto): CashVoucherRecord {
  const displayAmount = getCashVoucherDisplayGrossAmount(record);
  const displayDisburseAmount = getCashVoucherDisplayDisburseAmount(record);

  return {
    ...record,
    amount: displayAmount,
    disburseAmount: displayDisburseAmount,
    costCenter: record.projectCode ?? record.costCenter ?? "",
    projectCode: record.projectCode ?? record.costCenter ?? "",
    createdBy: record.createdBy ?? undefined,
    disbursementType: (record.details[0] as unknown as { disbursementType?: string | null; disbursementTypeSnapshot?: string | null } | undefined)?.disbursementType
      ?? (record.details[0] as unknown as { disbursementTypeSnapshot?: string | null } | undefined)?.disbursementTypeSnapshot
      ?? "",
    exchangeRate: String(record.exchangeRate ?? "1.00"),
    history: [],
    invoiceReferenceNo: record.invoiceReferenceNo ?? "",
    lineEntries: record.details.map((detail) => ({
      id: detail.id,
      disbursementType: (detail as typeof detail & { disbursementType?: string | null; disbursementTypeSnapshot?: string | null }).disbursementType?.trim()
        || (detail as typeof detail & { disbursementTypeSnapshot?: string | null }).disbursementTypeSnapshot?.trim() || undefined,
      disbursementTypeId: (detail as typeof detail & { disbursementTypeId?: string | null }).disbursementTypeId ?? undefined,
      accountCode: detail.accountCode,
      accountName: detail.accountTitle,
      checkDate: detail.checkDate ?? undefined,
      checkNo: detail.checkNo ?? undefined,
      checkStatus: detail.checkStatus ?? undefined,
      partyCode: detail.partyCode ?? undefined,
      partyName: detail.partyName ?? undefined,
      responsibilityCenter: detail.responsibilityCenter ?? undefined,
      responsibilityCenterId: detail.responsibilityCenterId ?? undefined,
      refId: detail.sourceReferenceNo ?? undefined,
      source: readPaymentVoucherLineSource(detail),
      vatType: detail.vatType ?? undefined,
      vatTypeId: detail.vatTypeId == null ? undefined : String(detail.vatTypeId),
      atcCode: detail.atcCode ?? undefined,
      atcId: detail.atcId == null ? undefined : String(detail.atcId),
      particulars: detail.particulars ?? "",
      remarks: detail.remarks ?? undefined,
      debit: detail.debit,
      credit: detail.credit,
      taxRate: "",
      taxDetails: {
        code: detail.vatCode ?? "",
        name: detail.vatType ?? "",
        responsibilityCenter: detail.responsibilityCenter ?? "",
        refId: detail.sourceReferenceNo ?? "",
        vatType: detail.vatType ?? "",
        grossAmount: detail.grossAmount,
        netAmount: detail.netOfVatAmount,
        vatCode: detail.vatCode ?? "",
        vatPercent: detail.vatPercent,
        vatAmount: detail.vatAmount,
        atcCode: detail.atcCode ?? "",
        atcTreatment: detail.atcTreatment as CashVoucherLineEntry["taxDetails"]["atcTreatment"] ?? "None",
        atcPercent: detail.atcRate,
        atcAmount: detail.atcAmount,
        amount: detail.netPayableAmount || detail.debit,
      },
      status: detail.debit === detail.credit ? "Balanced" : "Pending",
    })),
    paymentDetails: createEmptyPaymentDetails(),
    voucherDate: record.documentDate,
    temporaryTransactionNo: record.temporaryTransactionNo,
    paymentDueDate: record.paymentDueDate ?? record.documentDate,
    paymentMethod: record.paymentMethod as CashVoucherRecord["paymentMethod"],
    preparedBy: record.preparedBy ?? "",
    projectName: record.projectName ?? "",
    sourceModule: isPaymentVoucherSourceModule(record.sourceModule) ? record.sourceModule : "",
    cashAdvanceReimbursementId: record.cashAdvanceReimbursementId ?? undefined,
    fundId: record.fundId ?? undefined,
    fundSourcePurpose: record.fundSourcePurpose ?? undefined,
    remarks: record.remarks ?? "",
    status: mapCashVoucherStatusFromApi(record.status),
    taxDetails: createApiTaxDetails(displayAmount),
    taxRate: "0%",
    transactionId: record.id,
    updatedBy: record.updatedBy ?? undefined,
    updatedAt: record.updatedAt ?? undefined,
    voucherReferenceNo: record.voucherReferenceNo ?? "",
    attachments: [],
  };
}

function getCashVoucherDisplayDisburseAmount(record: CashVoucherRecordResponseDto) {
  const rawRecord = record as unknown as CashVoucherRecord & { details?: ApiCashVoucherLineAmountSource[] };
  const sourceRows = (rawRecord.lineEntries ?? rawRecord.details ?? []).filter((entry) => !isGeneratedCashVoucherApiLine(entry));
  const disburseAmount = sourceRows.reduce((sum, entry) => sum + getCashVoucherApiLineDisburseAmount(entry), 0);

  return disburseAmount > 0 ? roundCashVoucherApiAmount(disburseAmount) : record.amount;
}

function getCashVoucherDisplayGrossAmount(record: CashVoucherRecordResponseDto) {
  const rawRecord = record as unknown as CashVoucherRecord & { details?: ApiCashVoucherLineAmountSource[] };
  const sourceRows = (rawRecord.lineEntries ?? rawRecord.details ?? []).filter((entry) => !isGeneratedCashVoucherApiLine(entry));
  const grossAmount = sourceRows.reduce((sum, entry) => sum + getCashVoucherApiLineGrossAmount(entry), 0);

  return grossAmount > 0 ? roundCashVoucherApiAmount(grossAmount) : record.amount;
}

function createEmptyPaymentDetails(): CashVoucherRecord["paymentDetails"] {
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

function createApiTaxDetails(amount: number): CashVoucherRecord["taxDetails"] {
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

function getCashVoucherApiLineDisburseAmount(entry: ApiCashVoucherLineAmountSource) {
  const grossAmount = getCashVoucherApiLineGrossAmount(entry);
  const atcPercent = Number(entry.taxDetails?.atcPercent || entry.atcPercent || 0);

  if (grossAmount > 0 && atcPercent > 0) {
    return grossAmount - grossAmount * (atcPercent / 100);
  }

  return Number(entry.taxDetails?.amount || entry.disburseAmount || 0) || grossAmount;
}

function getCashVoucherApiLineGrossAmount(entry: ApiCashVoucherLineAmountSource) {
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

export function isGeneratedCashVoucherApiLine(entry: ApiCashVoucherLineAmountSource) {
  const id = String(entry.id ?? "");
  const accountName = String(entry.accountName || entry.accountTitle || "")
    .trim()
    .toLowerCase();

  return (
    (Number(entry.credit || 0) > 0 && Number(entry.debit || 0) <= 0) ||
    id.startsWith("auto-input-vat-") ||
    id.startsWith("auto-ewt-") ||
    id.startsWith("auto-credit-") ||
    accountName === "input vat" ||
    accountName === "expanded withholding tax" ||
    accountName === "cash on hand" ||
    accountName === "cash in bank" ||
    accountName.startsWith("cash in bank - ") ||
    accountName === "check cashvoucher clearing" ||
    accountName === "online payment clearing"
  );
}

function roundCashVoucherApiAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function mapCashVoucherStatusFromApi(status: string): CashVoucherStatus {
  const statusMap: Record<string, CashVoucherStatus> = {
    APPROVED: "Posted",
    CANCELLED: "Cancelled",
    CLOSED: "Closed",
    DISAPPROVED: "Disapproved",
    DRAFT: "Draft",
    FOR_APPROVAL: "For Approval",
    POSTED: "Posted",
  };

  return statusMap[status] ?? (status as CashVoucherStatus);
}

function mapCashVoucherStatusToApi(status: string): ApiCashVoucherStatus {
  const statusMap: Record<string, ApiCashVoucherStatus> = {
    Cancelled: "CANCELLED",
    Closed: "CLOSED",
    Disapproved: "DISAPPROVED",
    Draft: "DRAFT",
    "For Approval": "FOR_APPROVAL",
    Open: "DRAFT",
    Posted: "POSTED",
  };

  return statusMap[status] ?? (status as ApiCashVoucherStatus);
}

function getCashVoucherPayloadDetails(details: CashVoucherLineEntry[], status?: CashVoucherStatus) {
  if (status === "Draft" || status === "Open" || !status) {
    return details.filter(cashVoucherLineEntryHasData);
  }

  return details;
}

function getCashVoucherPayloadJournalEntries(
  details: CashVoucherLineEntry[],
  status?: CashVoucherStatus,
  currency?: string,
  exchangeRate?: string | number,
): CreateCashVoucherDto["journalEntries"] | undefined {
  if (status === "Draft" || status === "Open" || !status) {
    return undefined;
  }

  const currencyCode = cleanOptional(currency) ?? "PHP";
  const effectiveExchangeRate = Number(exchangeRate ?? 1) || 1;

  return details.filter(cashVoucherLineEntryHasData).map((detail, index) => ({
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

function cashVoucherLineEntryHasData(detail: CashVoucherLineEntry) {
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

