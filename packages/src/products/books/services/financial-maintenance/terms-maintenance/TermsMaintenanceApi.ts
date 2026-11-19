import {
  termsMaintenanceControllerCreateV1,
  termsMaintenanceControllerFindAllV1,
  termsMaintenanceControllerFindOptionsV1,
  termsMaintenanceControllerImportTermsV1,
  termsMaintenanceControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/terms-maintenance/terms-maintenance";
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
  TermsMaintenance,
  TermsMaintenanceDatemode,
  TermsMaintenanceFormValues,
  TermsMaintenanceListResult,
  TermsMaintenanceLookupResult,
  TermsMaintenanceStatus,
  TermsMaintenanceType,
} from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";

const DEFAULT_TERMS_MAINTENANCE_TYPE: TermsMaintenanceType = "CREDIT";

export async function fetchTerms(): Promise<TermsMaintenanceListResult> {
  const response = await termsMaintenanceControllerFindAllV1();

  return {
    terms: response.terms.map(mapApiTerm),
    statistics: response.statistics,
    permissions: {
      ...response.permissions,
      canImport: response.permissions.canImport ?? false,
    },
  };
}

export async function fetchTermOptions(includeHours = false): Promise<TermsMaintenanceLookupResult> {
  // Hour terms are Cash Advance liquidation terms; credit-term pickers leave them out.
  const response = await termsMaintenanceControllerFindOptionsV1(includeHours ? { includeHours: "true" } : undefined);

  return {
    terms: response.terms.map(mapApiTermOption),
  };
}

export async function createTerm(values: TermsMaintenanceFormValues): Promise<TermsMaintenance> {
  const response = await termsMaintenanceControllerCreateV1(toApiTermPayload(values));

  return mapApiTerm(response.term);
}

export async function updateTerm(term: TermsMaintenance): Promise<TermsMaintenance> {
  const response = await termsMaintenanceControllerUpdateV1(term.id, toApiTermPayload(term));

  return mapApiTerm(response.term);
}

export async function importTerms(terms: TermsMaintenance[]): Promise<TermsMaintenance[]> {
  const response = await termsMaintenanceControllerImportTermsV1({
    terms: terms.map(toApiTermPayload),
  });

  return response.terms.map(mapApiTerm);
}

function mapApiTerm(term: TermResponseDto): TermsMaintenance {
  return {
    id: term.id,
    name: term.name,
    termType: (term.termType as TermsMaintenanceType) ?? DEFAULT_TERMS_MAINTENANCE_TYPE,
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

function mapApiTermOption(term: TermLookupOptionResponseDto): TermsMaintenance {
  return {
    id: term.id,
    name: term.name,
    termType: (term.termType as TermsMaintenanceType) ?? DEFAULT_TERMS_MAINTENANCE_TYPE,
    description: "",
    datemode: mapDateModeFromApi(term.dateMode),
    period: String(term.period),
    downpayment: Number((term as unknown as { downpayment?: number }).downpayment ?? 0),
    downpaymentType: term.downpaymentType === "AMOUNT" ? "AMOUNT" : "PERCENTAGE",
    status: mapStatusFromApi(term.status),
  };
}

function toApiTermPayload(term: TermsMaintenance | TermsMaintenanceFormValues): CreateTermDto {
  return {
    name: term.name.trim(),
    termType: DEFAULT_TERMS_MAINTENANCE_TYPE,
    description: term.description.trim(),
    dateMode: mapDateModeToApi(term.datemode),
    period: Number(term.period),
    status: mapStatusToApi(term.status),
    downpayment: Number(term.downpayment ?? 0),
    downpaymentType: term.downpaymentType ?? "PERCENTAGE",
  };
}

function mapDateModeFromApi(value: TermResponseDtoDateMode | TermLookupOptionResponseDto["dateMode"]): TermsMaintenanceDatemode {
  if (value === "DAY") return "Day";
  if (value === "MONTH") return "Month";
  if (value === "HOUR") return "Hour";
  return "Year";
}

function mapDateModeToApi(value: TermsMaintenanceDatemode): CreateTermDtoDateMode {
  if (value === "Day") return "DAY";
  if (value === "Month") return "MONTH";
  // Hour terms are elapsed-hour Cash Advance liquidation terms.
  if (value === "Hour") return "HOUR";
  return "YEAR";
}

function mapStatusFromApi(value: TermResponseDtoStatus | TermLookupOptionResponseDto["status"]): TermsMaintenanceStatus {
  return value === "ACTIVE" ? "Active" : "Inactive";
}

function mapStatusToApi(value: TermsMaintenanceStatus): CreateTermDtoStatus {
  return value === "Active" ? "ACTIVE" : "INACTIVE";
}
