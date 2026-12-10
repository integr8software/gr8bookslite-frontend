import {
  paymentTermsControllerCreateV1,
  paymentTermsControllerFindAllV1,
  paymentTermsControllerFindOptionsV1,
  paymentTermsControllerImportTermsV1,
  paymentTermsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/payment-terms/payment-terms";
import type {
  CreateTermDto,
  CreateTermDtoDateMode,
  CreateTermDtoStatus,
  TermLookupOptionResponseDto,
  TermResponseDto,
  TermResponseDtoDateMode,
  TermResponseDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  PaymentTerms,
  PaymentTermsDatemode,
  PaymentTermsFormValues,
  PaymentTermsListResult,
  PaymentTermsLookupResult,
  PaymentTermsStatus,
  PaymentTermsType,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";

const DEFAULT_PAYMENT_TERMS_TYPE: PaymentTermsType = "CREDIT";

export async function fetchTerms(): Promise<PaymentTermsListResult> {
  const response = await paymentTermsControllerFindAllV1();

  return {
    terms: response.terms.map(mapApiTerm),
    statistics: response.statistics,
    permissions: {
      ...response.permissions,
      canImport: response.permissions.canImport ?? false,
    },
  };
}

export async function fetchTermOptions(includeHours = false): Promise<PaymentTermsLookupResult> {
  // Hour terms are Cash Advance liquidation terms; credit-term pickers leave them out.
  const response = await paymentTermsControllerFindOptionsV1(includeHours ? { includeHours: "true" } : undefined);

  return {
    terms: response.terms.map(mapApiTermOption),
  };
}

export async function createTerm(values: PaymentTermsFormValues): Promise<PaymentTerms> {
  const response = await paymentTermsControllerCreateV1(toApiTermPayload(values));

  return mapApiTerm(response.term);
}

export async function updateTerm(term: PaymentTerms): Promise<PaymentTerms> {
  const response = await paymentTermsControllerUpdateV1(term.id, toApiTermPayload(term));

  return mapApiTerm(response.term);
}

export async function importTerms(terms: PaymentTerms[]): Promise<PaymentTerms[]> {
  const response = await paymentTermsControllerImportTermsV1({
    terms: terms.map(toApiTermPayload),
  });

  return response.terms.map(mapApiTerm);
}

function mapApiTerm(term: TermResponseDto): PaymentTerms {
  return {
    id: term.id,
    name: term.name,
    termType: (term.termType as PaymentTermsType) ?? DEFAULT_PAYMENT_TERMS_TYPE,
    description: term.description ?? "",
    datemode: mapDateModeFromApi(term.dateMode),
    period: String(term.period),
    downpayment: Number(term.downpayment ?? 0),
    downpaymentType: term.downpaymentType === "AMOUNT" ? "AMOUNT" : "PERCENTAGE",
    status: mapStatusFromApi(term.status),
    createdBy: term.createdBy ?? "-",
    createdAt: term.createdAt,
    updatedBy: term.updatedBy,
    updatedAt: term.updatedAt,
  };
}

function mapApiTermOption(term: TermLookupOptionResponseDto): PaymentTerms {
  return {
    id: term.id,
    name: term.name,
    termType: (term.termType as PaymentTermsType) ?? DEFAULT_PAYMENT_TERMS_TYPE,
    description: "",
    datemode: mapDateModeFromApi(term.dateMode),
    period: String(term.period),
    downpayment: Number((term as unknown as { downpayment?: number }).downpayment ?? 0),
    downpaymentType: term.downpaymentType === "AMOUNT" ? "AMOUNT" : "PERCENTAGE",
    status: mapStatusFromApi(term.status),
  };
}

function toApiTermPayload(term: PaymentTerms | PaymentTermsFormValues): CreateTermDto {
  return {
    name: term.name.trim(),
    termType: DEFAULT_PAYMENT_TERMS_TYPE,
    description: term.description.trim(),
    dateMode: mapDateModeToApi(term.datemode),
    period: Number(term.period),
    status: mapStatusToApi(term.status),
    downpayment: Number(term.downpayment ?? 0),
    downpaymentType: term.downpaymentType ?? "PERCENTAGE",
  };
}

function mapDateModeFromApi(value: TermResponseDtoDateMode | TermLookupOptionResponseDto["dateMode"]): PaymentTermsDatemode {
  if (value === "DAY") return "Day";
  if (value === "MONTH") return "Month";
  if (value === "HOUR") return "Hour";
  return "Year";
}

function mapDateModeToApi(value: PaymentTermsDatemode): CreateTermDtoDateMode {
  if (value === "Day") return "DAY";
  if (value === "Month") return "MONTH";
  // Hour terms are elapsed-hour Cash Advance liquidation terms.
  if (value === "Hour") return "HOUR";
  return "YEAR";
}

function mapStatusFromApi(value: TermResponseDtoStatus | TermLookupOptionResponseDto["status"]): PaymentTermsStatus {
  return value === "ACTIVE" ? "Active" : "Inactive";
}

function mapStatusToApi(value: PaymentTermsStatus): CreateTermDtoStatus {
  return value === "Active" ? "ACTIVE" : "INACTIVE";
}
