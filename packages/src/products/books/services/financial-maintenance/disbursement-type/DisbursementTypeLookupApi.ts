import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { DisbursementTypeOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  DisbursementTypeLookupOption,
  DisbursementTypeLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeLookupTypes";
import type { DisbursementTypeMaintenanceKind } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";

const DisbursementTypeLookupApiPaths: Record<DisbursementTypeMaintenanceKind, string> = {
  collection: "/maintenance/financial-management/collection-types/options",
  disbursement: "/maintenance/financial-management/disbursement-types/options",
};

export async function fetchDisbursementTypeLookupOptions(
  query: DisbursementTypeLookupQuery = {},
  kind: DisbursementTypeMaintenanceKind = "disbursement",
): Promise<DisbursementTypeLookupOption[]> {
  const response = await ApiClient.get<{ options: DisbursementTypeOptionResponseDto[] }>(
    DisbursementTypeLookupApiPaths[kind],
    {
      params: {
        status: query.status || "ACTIVE",
        search: query.search || undefined,
      },
    },
  );

  return (response.data.options ?? []).map(mapDisbursementTypeToLookupOption);
}

export function mapDisbursementTypeToLookupOption(
  option: DisbursementTypeOptionResponseDto,
): DisbursementTypeLookupOption {
  const accountTitle = option.accountTitle?.trim() || "";
  const isSameAsDisbursementType =
    accountTitle.toLowerCase() === option.defaultAccountName.trim().toLowerCase();
  const description = !isSameAsDisbursementType ? accountTitle : "";

  return {
    id: option.id,
    type: option.type,
    defaultAccountName: option.defaultAccountName,
    accountCode: option.accountCode ?? "",
    accountTitle,
    chartAccountId: option.chartAccountId,
    accountType: option.accountType,
    accountNature: option.accountNature,
    status: option.status,
    label: option.accountCode || "",
    name: option.defaultAccountName,
    value: option.defaultAccountName,
    description,
  };
}
