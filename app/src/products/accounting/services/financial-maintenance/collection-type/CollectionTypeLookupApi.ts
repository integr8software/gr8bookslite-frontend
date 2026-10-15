import { ApiClient } from "@/app/src/shared/services/api/ApiClient";
import type { DisbursementTypeOptionResponseDto } from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import type {
  CollectionTypeLookupOption,
  CollectionTypeLookupQuery,
} from "@/app/src/products/accounting/types/financial-maintenance/collection-type/CollectionTypeLookupTypes";
import type { CollectionTypeMaintenanceKind } from "@/app/src/products/accounting/types/financial-maintenance/collection-type/CollectionTypeTypes";

const CollectionTypeLookupApiPaths: Record<CollectionTypeMaintenanceKind, string> = {
  collection: "/maintenance/financial-management/collection-types/options",
  disbursement: "/maintenance/financial-management/disbursement-types/options",
};

export async function fetchCollectionTypeLookupOptions(
  query: CollectionTypeLookupQuery = {},
  kind: CollectionTypeMaintenanceKind = "collection",
): Promise<CollectionTypeLookupOption[]> {
  const response = await ApiClient.get<{ options: DisbursementTypeOptionResponseDto[] }>(
    CollectionTypeLookupApiPaths[kind],
    {
      params: {
        status: query.status || "ACTIVE",
        search: query.search || undefined,
      },
    },
  );

  return (response.data.options ?? []).map(mapCollectionTypeToLookupOption);
}

export function mapCollectionTypeToLookupOption(
  option: DisbursementTypeOptionResponseDto,
): CollectionTypeLookupOption {
  const description =
    option.description?.trim() && option.description.trim().toLowerCase() !== option.defaultAccountName.trim().toLowerCase()
      ? option.description.trim()
      : option.accountTitle?.trim() && option.accountTitle.trim().toLowerCase() !== option.defaultAccountName.trim().toLowerCase()
        ? option.accountTitle.trim()
        : "";

  return {
    id: option.id,
    type: option.type,
    defaultAccountName: option.defaultAccountName,
    accountCode: option.accountCode ?? "",
    accountTitle: option.accountTitle ?? "",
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
