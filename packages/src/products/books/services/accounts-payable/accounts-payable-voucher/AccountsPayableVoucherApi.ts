import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  AccountsPayableVoucherControllerFindCopyFromCandidatesV1Params,
  AccountsPayableVoucherCopyFromCandidateDto,
  CreateAccountsPayableVoucherDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  accountsPayableVoucherControllerCreateV1,
  accountsPayableVoucherControllerFindAllV1,
  accountsPayableVoucherControllerFindCopyFromCandidatesV1,
  accountsPayableVoucherControllerFindOneV1,
  accountsPayableVoucherControllerFindPartyOptionsV1,
  accountsPayableVoucherControllerFindPayableAccountOptionsV1,
  accountsPayableVoucherControllerFindResponsibilityCenterOptionsV1,
  accountsPayableVoucherControllerFindTermOptionsV1,
  accountsPayableVoucherControllerUpdateStatusV1,
  accountsPayableVoucherControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/accounts-payable-voucher/accounts-payable-voucher";
import { fetchJournalVoucherMaintenanceTypes } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import type {
  AccountsPayableVoucherFormValues,
  AccountsPayableVoucherLookupAccount,
  AccountsPayableVoucherLookupAccountOptions,
  AccountsPayableVoucherLookupParty,
  AccountsPayableVoucherLookupResponsibilityCenter,
  AccountsPayableVoucherLookupTerm,
  AccountsPayableVoucherListData,
  AccountsPayableVoucherPayableType,
  AccountsPayableVoucherRecord,
  AccountsPayableVoucherStatistics,
  AccountsPayableVoucherStatus,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";

type ApiAccountsPayableVoucherStatus = string;
type ApiAccountsPayableVoucherPayableType = string;

type ApiAccountsPayableVoucherDetails = {
  amount: number | string | null;
  grossAmount?: number | string | null;
  purchaseOrderEntryId?: string | null;
  branchUnitId?: number | null;
  companyId?: number | null;
  currencyCode?: string | null;
  atc?: string | null;
  atcTreatment?: string | null;
  atcAmount?: number | string | null;
  atcPercent?: number | string | null;
  exchangeRate?: number | string | null;
  expenseAccountCode: string;
  expenseAccountId?: string | null;
  expenseType: string;
  id: string;
  lineNumber: number;
  netAmount?: number | string | null;
  particulars?: string | null;
  partyCode?: string | null;
  partyId?: string | null;
  partyName?: string | null;
  referenceNo?: string | null;
  responsibilityCenter?: string | null;
  responsibilityCenterId?: string | null;
  totalAmountDue?: number | string | null;
  vat?: string | null;
  vatAmount?: number | string | null;
  vatPercent?: number | string | null;
};

type ApiJournalEntry = {
  accountCode: string;
  accountId?: string | null;
  accountTitle: string;
  atcCode?: string | null;
  credit?: number | string | null;
  currencyCode?: string | null;
  debit?: number | string | null;
  exchangeRate?: number | string | null;
  id: string;
  lineNumber: number;
  particulars?: string | null;
  partyCode?: string | null;
  partyName?: string | null;
  referenceId?: string | null;
  referenceType?: string | null;
  refNo?: string | null;
  responsibilityCenter?: string | null;
  responsibilityCenterId?: string | null;
  vatType?: string | null;
};

type ApiAccountsPayableVoucher = {
  id: string;
  transactionNo: string;
  documentDate: string;
  supplierInvoiceNo?: string | null;
  supplierInvoiceDate?: string | null;
  dueDate: string;
  paymentSchedules?: import("@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes").PaymentScheduleItem[] | null;
  partyCode: string;
  partyId?: string | null;
  partyName: string;
  address?: string | null;
  contactNo?: string | null;
  contactPerson?: string | null;
  projectCode?: string | null;
  projectName?: string | null;
  responsibilityCenterId?: string | null;
  responsibilityCenter?: string | null;
  currency: string;
  exchangeRate: number | string | null;
  amount: number | string | null;
  termId?: string | null;
  terms?: string | null;
  referenceNo?: string | null;
  purchaseOrderId?: string | null;
  creditAccountId?: string | null;
  creditAccountCode: string;
  creditAccountTitle: string;
  payableType: ApiAccountsPayableVoucherPayableType;
  remarks?: string | null;
  status: ApiAccountsPayableVoucherStatus;
  branchUnitId?: number | null;
  createdAt: string;
  updatedAt: string;
  details: ApiAccountsPayableVoucherDetails[];
  journalEntries: ApiJournalEntry[];
};

type AccountsPayableVoucherPartyLookupResponse = {
  parties: AccountsPayableVoucherLookupParty[];
};

// Local response types — the generated functions return `void` (untyped) so we cast.
type ApiApvListResponse = {
  pagination: AccountsPayableVoucherListData["pagination"];
  permissions: AccountsPayableVoucherListData["permissions"];
  vouchers: ApiAccountsPayableVoucher[];
  statistics?: Partial<AccountsPayableVoucherStatistics & { approvedVouchers: number; closedVouchers: number }>;
};
type ApiApvSingleResponse = { voucher: ApiAccountsPayableVoucher };
type ApiApvPartyOptionsResponse = { parties: AccountsPayableVoucherLookupParty[] };
type ApiApvTermOptionsResponse = { terms: AccountsPayableVoucherLookupTerm[] };
type ApiApvResponsibilityCenterOptionsResponse = {
  responsibilityCenters: AccountsPayableVoucherLookupResponsibilityCenter[];
};
type ApiApvPayableAccountOptionsResponse = {
  accountOptions: AccountsPayableVoucherLookupAccountOptions;
};

type AccountsPayableVoucherListQuery = {
  amountFrom?: number | null;
  amountTo?: number | null;
  branchUnitId?: number | null;
  documentDateFrom?: string | null;
  documentDateTo?: string | null;
  limit?: number;
  page?: number;
  search?: string | null;
  sortBy?: "transactionNo" | "documentDate" | "partyName" | "payableType" | "amount" | "currency" | "status" | "createdAt" | "updatedAt";
  sortDirection?: "asc" | "desc";
  status?: AccountsPayableVoucherStatus | "all" | null;
};

type AccountsPayableVoucherAccountOptionsResponse = {
  accounts: AccountsPayableVoucherLookupAccount[];
};

const AccountsPayableVoucherLookupApiPath = "/accounts-payable/accounts-payable-voucher/lookups";

const StatusFromApi: Record<string, AccountsPayableVoucherStatus> = {
  APPROVED: "Posted",
  CLOSED: "Closed",
  CANCELLED: "Cancelled",
  DISAPPROVED: "Disapproved",
  DRAFT: "Draft",
  FOR_APPROVAL: "For Approval",
  POSTED: "Posted",
};

const StatusToApi: Record<AccountsPayableVoucherStatus, ApiAccountsPayableVoucherStatus> = {
  Cancelled: "CANCELLED",
  Closed: "CLOSED",
  Disapproved: "DISAPPROVED",
  Draft: "DRAFT",
  "For Approval": "FOR_APPROVAL",
  Posted: "POSTED",
};

const PayableTypeFromApi: Record<string, AccountsPayableVoucherPayableType> = {
  ACCRUED_PAYABLE: "Accrued Payable",
  EMPLOYEE_PAYABLE: "Employee Payable",
  NON_TRADE_PAYABLE: "Non-Trade Payable",
  TAX_PAYABLE: "Tax Payable",
  TRADE_PAYABLE: "Trade Payable",
};

const PayableTypeToApi: Record<AccountsPayableVoucherPayableType, ApiAccountsPayableVoucherPayableType> = {
  "Accrued Payable": "ACCRUED_PAYABLE",
  "Employee Payable": "EMPLOYEE_PAYABLE",
  "Non-Trade Payable": "NON_TRADE_PAYABLE",
  "Tax Payable": "TAX_PAYABLE",
  "Trade Payable": "TRADE_PAYABLE",
};

export async function fetchAccountsPayableVouchers(query: AccountsPayableVoucherListQuery = {}): Promise<AccountsPayableVoucherListData> {
  const response = (await accountsPayableVoucherControllerFindAllV1(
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
  )) as unknown as ApiApvListResponse;

  return {
    pagination: response.pagination,
    permissions: response.permissions,
    records: response.vouchers.map(mapApiAccountsPayableVoucher),
    statistics: mapApiAccountsPayableVoucherStatistics(response.statistics),
  };
}

export async function fetchAccountsPayableVoucher(
  id: string,
  query: Pick<AccountsPayableVoucherListQuery, "branchUnitId"> = {},
): Promise<AccountsPayableVoucherRecord> {
  const response = (await accountsPayableVoucherControllerFindOneV1(
    id,
    cleanQueryParams({
      branchUnitId: query.branchUnitId,
    }),
  )) as unknown as ApiApvSingleResponse;

  return mapApiAccountsPayableVoucher(response.voucher);
}

export async function fetchAccountsPayableVoucherPartyOptions() {
  try {
    const response = (await accountsPayableVoucherControllerFindPartyOptionsV1()) as unknown as ApiApvPartyOptionsResponse;

    if (response.parties.length > 0) {
      return response.parties;
    }
  } catch {
    // Fall back to shared company-scoped party options so APV creation is not blocked by maintenance permissions.
  }

  return fetchAccountsPayableVoucherSharedPartyOptions();
}

export async function fetchAccountsPayableVoucherTermOptions() {
  const response = (await accountsPayableVoucherControllerFindTermOptionsV1()) as unknown as ApiApvTermOptionsResponse;

  return response.terms;
}

export async function fetchAccountsPayableVoucherResponsibilityCenterOptions() {
  const response =
    (await accountsPayableVoucherControllerFindResponsibilityCenterOptionsV1()) as unknown as ApiApvResponsibilityCenterOptionsResponse;

  return response.responsibilityCenters;
}

export async function fetchAccountsPayableVoucherExpenseTypeOptions(): Promise<AccountsPayableVoucherLookupAccount[]> {
  const options = await fetchJournalVoucherMaintenanceTypes();
  return options.map((option) => ({
    id: option.accountId,
    accountNumber: option.accountCode,
    accountName: option.name,
    accountType: option.source,
    statementGroup: "Income Statement",
    statementSection: option.source,
    normalBalance: option.source === "DISBURSEMENT" ? "Debit" : "Credit",
    accountCategory: option.source,
    description: option.accountTitle,
    status: "Active",
  }));
}
export async function fetchAccountsPayableVoucherPostingAccountOptions() {
  const response = await ApiClient.get<AccountsPayableVoucherAccountOptionsResponse>(
    `${AccountsPayableVoucherLookupApiPath}/posting-accounts`,
  );

  return response.data.accounts;
}

export async function fetchAccountsPayableVoucherPayableAccountOptions() {
  const response = (await accountsPayableVoucherControllerFindPayableAccountOptionsV1()) as unknown as ApiApvPayableAccountOptionsResponse;

  return response;
}

export type AccountsPayableVoucherCopyFromCandidate = AccountsPayableVoucherCopyFromCandidateDto;

export async function fetchAccountsPayableVoucherCopyFromCandidates(query: {
  branchUnitId?: number | null;
  limit?: number;
  page?: number;
  partyCode?: string | null;
  partyName?: string | null;
  search?: string;
  target: "cash-voucher" | "disbursement-voucher";
}) {
  const records: AccountsPayableVoucherCopyFromCandidate[] = [];
  // Without a requested page, load every page so older vouchers stay selectable.
  for (let page = query.page ?? 1; ; page += 1) {
    const response = await accountsPayableVoucherControllerFindCopyFromCandidatesV1(
      cleanQueryParams({
        branchUnitId: query.branchUnitId,
        limit: query.limit ?? 100,
        page,
        partyCode: query.partyCode,
        partyName: query.partyName,
        search: query.search,
        target: query.target,
      }) as AccountsPayableVoucherControllerFindCopyFromCandidatesV1Params,
    );
    records.push(...response.records);
    if (query.page || page >= response.pagination.totalPages) return records;
  }
}

async function fetchAccountsPayableVoucherSharedPartyOptions() {
  const partiesById = new Map<string, AccountsPayableVoucherLookupParty>();
  const lookupResults = await Promise.allSettled([
    ApiClient.get<AccountsPayableVoucherPartyLookupResponse>("/parties/options/VENDOR"),
    ApiClient.get<AccountsPayableVoucherPartyLookupResponse>("/parties/options/EMPLOYEE"),
  ]);

  lookupResults.forEach((result) => {
    if (result.status !== "fulfilled") {
      return;
    }

    result.value.data.parties.forEach((party) => {
      partiesById.set(party.id, normalizeLookupParty(party));
    });
  });

  if (partiesById.size === 0) {
    const fullParties = await fetchAccountsPayableVoucherFullPartyFallback();

    fullParties.forEach((party) => {
      partiesById.set(party.id, party);
    });
  }

  return [...partiesById.values()];
}

async function fetchAccountsPayableVoucherFullPartyFallback() {
  try {
    const response = await ApiClient.get<{
      parties: Array<
        Partial<AccountsPayableVoucherLookupParty> & {
          partyName?: string | null;
          tradeName?: string | null;
          firstName?: string | null;
          middleName?: string | null;
          lastName?: string | null;
          suffixName?: string | null;
        }
      >;
    }>("/parties", {
      params: {
        page: 1,
        pageSize: 500,
        sortBy: "name",
        sortDirection: "asc",
      },
    });

    return response.data.parties
      .filter(
        (party) =>
          normalizeStatus(party.status) === "ACTIVE" &&
          (party.partyTypes ?? []).some((partyType) => ["VENDOR", "EMPLOYEE"].includes(String(partyType).toUpperCase())),
      )
      .map((party) => normalizeLookupParty(party));
  } catch {
    return [];
  }
}

function normalizeLookupParty(
  party: Partial<AccountsPayableVoucherLookupParty> & {
    partyName?: string | null;
    tradeName?: string | null;
    firstName?: string | null;
    middleName?: string | null;
    lastName?: string | null;
    suffixName?: string | null;
  },
): AccountsPayableVoucherLookupParty {
  return {
    id: party.id ?? party.partyCodeNo ?? "",
    partyCodeNo: party.partyCodeNo ?? "",
    classification: party.classification ?? "INDIVIDUAL",
    partyTypes: party.partyTypes ?? [],
    status: "ACTIVE",
    name:
      party.name?.trim() ||
      party.tradeName?.trim() ||
      party.partyName?.trim() ||
      [party.firstName, party.middleName, party.lastName, party.suffixName]
        .map((part) => part?.trim())
        .filter(Boolean)
        .join(" ") ||
      party.partyCodeNo ||
      "",
    address: party.address ?? createEmptyLookupAddress(),
    addresses: party.addresses ?? [],
    defaultPayableAccount: party.defaultPayableAccount ?? "",
    termId: party.termId ?? "",
    termName: party.termName ?? "",
    defaultPurchaseInputVatTaxSourceKey: party.defaultPurchaseInputVatTaxSourceKey ?? "",
    defaultPurchaseEwtTaxSourceKey: party.defaultPurchaseEwtTaxSourceKey ?? "",
    defaultTaxTreatment: party.defaultTaxTreatment,
    defaultPurchaseFwtTaxSourceKey: party.defaultPurchaseFwtTaxSourceKey ?? "",
    defaultPurchaseWvatTaxSourceKey: party.defaultPurchaseWvatTaxSourceKey ?? "",
    contactPerson: party.contactPerson ?? "",
    email: party.email ?? "",
    contactNo: party.contactNo ?? "",
  };
}

function normalizeStatus(status: unknown) {
  return String(status ?? "")
    .trim()
    .toUpperCase();
}

function createEmptyLookupAddress() {
  return {
    id: "",
    addressName: "",
    addressLine1: "",
    addressLine2: "",
    barangay: "",
    barangayCode: "",
    cityMunicipality: "",
    cityMunicipalityCode: "",
    isBilling: false,
    isBuilding: false,
    isDefault: true,
    isDelivery: false,
    isForeign: false,
    isHome: false,
    province: "",
    provinceCode: "",
    region: "",
    regionCode: "",
  };
}

export async function createAccountsPayableVoucher(
  values: AccountsPayableVoucherFormValues,
  branchUnitId?: number | null,
): Promise<AccountsPayableVoucherRecord> {
  const response = (await accountsPayableVoucherControllerCreateV1(
    toApiAccountsPayableVoucherPayload(values, branchUnitId),
  )) as unknown as ApiApvSingleResponse;

  return mapApiAccountsPayableVoucher(response.voucher);
}

export async function updateAccountsPayableVoucher(
  record: AccountsPayableVoucherRecord,
  branchUnitId?: number | null,
): Promise<AccountsPayableVoucherRecord> {
  const response = (await accountsPayableVoucherControllerUpdateV1(
    record.id,
    toApiAccountsPayableVoucherPayload(record, branchUnitId),
  )) as unknown as ApiApvSingleResponse;

  return mapApiAccountsPayableVoucher(response.voucher);
}

export async function updateAccountsPayableVoucherStatus(input: {
  recordId: string;
  status: AccountsPayableVoucherStatus;
}): Promise<AccountsPayableVoucherRecord> {
  const response = (await accountsPayableVoucherControllerUpdateStatusV1(input.recordId, {
    status: mapStatusToApi(
      input.status,
    ) as import("@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas").UpdateAccountsPayableVoucherStatusDtoStatus,
  })) as unknown as ApiApvSingleResponse;

  return mapApiAccountsPayableVoucher(response.voucher);
}

function mapApiAccountsPayableVoucher(voucher: ApiAccountsPayableVoucher): AccountsPayableVoucherRecord {
  const remarks = voucher.remarks ?? "";
  const details = voucher.details ?? [];

  return {
    accountingEntries: voucher.journalEntries.map((entry) => mapApiJournalEntry(entry, remarks, details)),
    address: voucher.address ?? "",
    amount: toNumber(voucher.amount),
    branchUnitId: voucher.branchUnitId ?? undefined,
    contactNo: voucher.contactNo ?? "",
    contactPerson: voucher.contactPerson ?? "",
    createdAt: voucher.createdAt,
    creditAccountCode: voucher.creditAccountCode,
    creditAccountId: voucher.creditAccountId ?? undefined,
    creditAccountTitle: voucher.creditAccountTitle,
    currency: voucher.currency,
    documentDate: voucher.documentDate,
    supplierInvoiceNo: voucher.supplierInvoiceNo ?? "",
    supplierInvoiceDate: voucher.supplierInvoiceDate ?? "",
    dueDate: voucher.dueDate,
    paymentSchedules: voucher.paymentSchedules ?? [],
    exchangeRate: toExchangeRate(voucher.exchangeRate),
    expenseLines: voucher.details.map((detail) => mapApiAccountsPayableVoucherDetails(detail, remarks)),
    id: voucher.id,
    partyCode: voucher.partyCode,
    partyId: voucher.partyId ?? undefined,
    partyName: voucher.partyName,
    payableType: mapPayableTypeFromApi(voucher.payableType),
    projectCode: voucher.projectCode ?? "",
    projectName: voucher.projectName ?? "",
    responsibilityCenterId: voucher.responsibilityCenterId ?? undefined,
    responsibilityCenter: voucher.responsibilityCenter ?? "",
    referenceNo: voucher.referenceNo ?? "",
    purchaseOrderId: voucher.purchaseOrderId ?? undefined,
    remarks,
    status: mapStatusFromApi(voucher.status),
    termId: voucher.termId ?? "",
    terms: voucher.terms ?? "",
    transactionNo: voucher.transactionNo,
    updatedAt: voucher.updatedAt,
  };
}

function mapApiAccountsPayableVoucherDetails(detail: ApiAccountsPayableVoucherDetails, remarks = "") {
  return {
    // amount is the entered Amount and grossAmount the computed gross; older records only stored the gross in amount.
    amount: toNumber(detail.grossAmount ?? detail.amount),
    branchUnitId: detail.branchUnitId ?? undefined,
    companyId: detail.companyId ?? undefined,
    currencyCode: detail.currencyCode ?? undefined,
    atc: detail.atc ?? "",
    atcTreatment: (detail.atcTreatment as "Inclusive" | "Gross Up" | "None") ?? "None",
    enteredAmount:
      detail.grossAmount != null
        ? toNumber(detail.amount)
        : detail.atcTreatment === "Gross Up"
          ? toNumber(detail.totalAmountDue)
          : toNumber(detail.amount),
    purchaseOrderEntryId: detail.purchaseOrderEntryId ?? undefined,
    atcAmount: toNumber(detail.atcAmount),
    atcPercent: toNumber(detail.atcPercent),
    exchangeRate: toExchangeRate(detail.exchangeRate),
    expenseAccountCode: detail.expenseAccountCode,
    expenseAccountId: detail.expenseAccountId ?? undefined,
    expenseType: detail.expenseType || "",
    id: detail.id,
    lineNumber: detail.lineNumber,
    netAmount: toNumber(detail.netAmount),
    particulars: detail.particulars ?? "",
    partyCode: detail.partyCode ?? "",
    partyId: detail.partyId ?? undefined,
    partyName: detail.partyName ?? "",
    referenceNo: detail.referenceNo ?? "",
    responsibilityCenter: detail.responsibilityCenter ?? "",
    responsibilityCenterId: detail.responsibilityCenterId ?? undefined,
    totalAmountDue: toNumber(detail.totalAmountDue),
    vat: detail.vat ?? "",
    vatAmount: toNumber(detail.vatAmount),
    vatPercent: toNumber(detail.vatPercent),
  };
}

function mapApiJournalEntry(entry: ApiJournalEntry, remarks = "", details: ApiAccountsPayableVoucherDetails[] = []) {
  const matchingDetail = details.find(
    (detail) => detail.expenseAccountCode?.trim() && detail.expenseAccountCode.trim() === entry.accountCode?.trim(),
  );

  return {
    accountCode: entry.accountCode,
    accountId: entry.accountId ?? undefined,
    accountTitle: entry.accountTitle?.trim() || matchingDetail?.expenseType?.trim() || matchingDetail?.particulars?.trim() || "",
    atcCode: entry.atcCode ?? "",
    credit: toNumber(entry.credit),
    currencyCode: entry.currencyCode ?? undefined,
    debit: toNumber(entry.debit),
    exchangeRate: toExchangeRate(entry.exchangeRate),
    id: entry.id,
    lineNumber: entry.lineNumber,
    particulars: getParticularsWithRemarksFallback(entry.particulars, remarks),
    partyCode: entry.partyCode ?? "",
    partyName: entry.partyName ?? "",
    referenceId: entry.referenceId ?? undefined,
    referenceType: entry.referenceType ?? "APV",
    refNo: entry.refNo ?? "",
    responsibilityCenter: entry.responsibilityCenter ?? "",
    responsibilityCenterId: entry.responsibilityCenterId ?? undefined,
    vatType: entry.vatType ?? "",
  };
}

function toApiAccountsPayableVoucherPayload(
  values: AccountsPayableVoucherFormValues | AccountsPayableVoucherRecord,
  branchUnitId?: number | null,
): CreateAccountsPayableVoucherDto {
  const currencyCode = values.currency.trim();
  const exchangeRate = toExchangeRate(values.exchangeRate);
  const remarks = cleanOptional(values.remarks);

  return {
    amount: toNumber(values.amount),
    branchUnitId: branchUnitId ?? values.branchUnitId ?? undefined,
    contactNo: cleanOptional(values.contactNo),
    contactPerson: cleanOptional(values.contactPerson),
    creditAccountCode: values.creditAccountCode.trim(),
    creditAccountId: cleanOptionalPositiveIntegerId(values.creditAccountId),
    creditAccountTitle: values.creditAccountTitle.trim(),
    currency: currencyCode,
    details: values.expenseLines.filter(accountsPayableVoucherExpenseLineHasPayloadData).map((line, index) => ({
      // amount is the entered Amount; grossAmount is computed from it by the EWT treatment.
      amount: toNumber(line.enteredAmount ?? line.amount),
      grossAmount: toNumber(line.amount),
      purchaseOrderEntryId: cleanOptional(line.purchaseOrderEntryId),
      currencyCode: cleanOptional(line.currencyCode) ?? currencyCode,
      atc: cleanOptional(line.atc),
      atcTreatment: line.atcTreatment ?? "None",
      atcAmount: toNumber(line.atcAmount),
      atcPercent: toNumber(line.atcPercent),
      exchangeRate: toExchangeRate(line.exchangeRate ?? exchangeRate),
      expenseAccountCode: line.expenseAccountCode.trim(),
      expenseAccountId: cleanOptionalPositiveIntegerId(line.expenseAccountId),
      expenseType: line.expenseType.trim(),
      lineNumber: index + 1,
      netAmount: toNumber(line.netAmount),
      particulars: cleanOptionalWithFallback(line.particulars, remarks),
      partyCode: cleanOptional(line.partyCode),
      partyId: cleanOptional(line.partyId),
      partyName: cleanOptional(line.partyName),
      referenceNo: cleanOptional(line.referenceNo),
      responsibilityCenter: cleanOptional(line.responsibilityCenter),
      responsibilityCenterId: cleanOptional(line.responsibilityCenterId),
      totalAmountDue: toNumber(line.totalAmountDue),
      vat: cleanOptional(line.vat),
      vatAmount: toNumber(line.vatAmount),
      vatPercent: toNumber(line.vatPercent),
    })),
    documentDate: values.documentDate,
    supplierInvoiceNo: cleanOptional(values.supplierInvoiceNo),
    supplierInvoiceDate: cleanOptional(values.supplierInvoiceDate),
    dueDate: values.dueDate,
    paymentSchedules: values.paymentSchedules ?? [],
    exchangeRate,
    journalEntries: values.accountingEntries.map((entry) => ({
      accountCode: entry.accountCode.trim(),
      accountId: cleanOptionalPositiveIntegerId(entry.accountId),
      accountTitle: entry.accountTitle.trim(),
      atcCode: cleanOptional(entry.atcCode),
      credit: toNumber(entry.credit),
      currencyCode: cleanOptional(entry.currencyCode) ?? currencyCode,
      debit: toNumber(entry.debit),
      exchangeRate: toExchangeRate(entry.exchangeRate ?? exchangeRate),
      lineNumber: entry.lineNumber,
      particulars: cleanOptionalWithFallback(entry.particulars, remarks),
      partyCode: cleanOptional(entry.partyCode),
      partyName: cleanOptional(entry.partyName),
      referenceType: cleanOptional(entry.referenceType) ?? "APV",
      refNo: cleanOptional(entry.refNo),
      responsibilityCenter: cleanOptional(entry.responsibilityCenter),
      responsibilityCenterId: cleanOptional(entry.responsibilityCenterId),
      vatType: cleanOptional(entry.vatType),
    })),
    partyCode: values.partyCode.trim(),
    partyId: cleanOptional(values.partyId),
    partyName: values.partyName.trim(),
    payableType: mapPayableTypeToApi(values.payableType),
    projectCode: cleanOptional(values.projectCode),
    projectName: cleanOptional(values.projectName),
    responsibilityCenterId: cleanOptionalPositiveIntegerId(values.responsibilityCenterId),
    responsibilityCenter: cleanOptional(values.responsibilityCenter),
    referenceNo: cleanOptional(values.referenceNo),
    purchaseOrderId: cleanOptional(values.purchaseOrderId),
    remarks,
    termId: values.termId.trim(),
    terms: cleanOptional(values.terms),
    transactionNo: cleanOptional(values.transactionNo),
  } as unknown as CreateAccountsPayableVoucherDto;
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

function cleanOptionalPositiveIntegerId(value?: string | null) {
  const normalized = value?.trim() ?? "";

  return /^\d+$/.test(normalized) && Number(normalized) > 0 ? normalized : null;
}

function cleanOptionalWithFallback(value: string | null | undefined, fallback: string | null) {
  return cleanOptional(value) ?? fallback;
}

function accountsPayableVoucherExpenseLineHasPayloadData(line: AccountsPayableVoucherFormValues["expenseLines"][number]) {
  return (
    line.expenseAccountCode.trim() !== "" ||
    line.expenseType.trim() !== "" ||
    line.particulars.trim() !== "" ||
    line.partyCode.trim() !== "" ||
    line.partyName.trim() !== "" ||
    line.referenceNo.trim() !== "" ||
    line.responsibilityCenter.trim() !== "" ||
    line.vat.trim() !== "" ||
    line.atc.trim() !== "" ||
    hasNonZeroAmount(line.amount) ||
    hasNonZeroAmount(line.netAmount) ||
    hasNonZeroAmount(line.totalAmountDue) ||
    hasNonZeroAmount(line.vatAmount) ||
    hasNonZeroAmount(line.atcAmount)
  );
}

function getParticularsWithRemarksFallback(particulars: string | null | undefined, remarks: string) {
  const normalizedParticulars = particulars?.trim() ?? "";

  return normalizedParticulars || remarks.trim();
}

function mapPayableTypeFromApi(value: ApiAccountsPayableVoucherPayableType): AccountsPayableVoucherPayableType {
  return PayableTypeFromApi[value] ?? (value as AccountsPayableVoucherPayableType);
}

function mapPayableTypeToApi(value: AccountsPayableVoucherPayableType): ApiAccountsPayableVoucherPayableType {
  return PayableTypeToApi[value] ?? value;
}

function mapStatusFromApi(value: ApiAccountsPayableVoucherStatus): AccountsPayableVoucherStatus {
  return StatusFromApi[value] ?? (value as AccountsPayableVoucherStatus);
}

function mapStatusToApi(value: AccountsPayableVoucherStatus): ApiAccountsPayableVoucherStatus {
  return StatusToApi[value] ?? value;
}

function mapApiAccountsPayableVoucherStatistics(
  statistics?: Partial<
    AccountsPayableVoucherStatistics & {
      approvedVouchers: number;
      closedVouchers: number;
    }
  >,
): AccountsPayableVoucherStatistics {
  return {
    cancelledVouchers: statistics?.cancelledVouchers ?? 0,
    disapprovedVouchers: statistics?.disapprovedVouchers ?? 0,
    draftVouchers: statistics?.draftVouchers ?? 0,
    forApprovalVouchers: statistics?.forApprovalVouchers ?? statistics?.approvedVouchers ?? 0,
    postedVouchers: statistics?.postedVouchers ?? statistics?.closedVouchers ?? 0,
    totalVouchers: statistics?.totalVouchers ?? 0,
  };
}

function toExchangeRate(value: number | string | null | undefined) {
  const numberValue = toNumber(value, 1);

  return numberValue > 0 ? numberValue : 1;
}

function toNumber(value: number | string | null | undefined, fallback = 0) {
  const numberValue = Number(value);

  return Number.isFinite(numberValue) ? numberValue : fallback;
}

function hasNonZeroAmount(value: number | string | null | undefined) {
  return Math.abs(toNumber(value)) > 0;
}
