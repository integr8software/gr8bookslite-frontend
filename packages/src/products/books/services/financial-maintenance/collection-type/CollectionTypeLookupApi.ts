import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { collectionTypeControllerFindOptionsV1 } from "@gr8books/frontend/shared/generated/api/collection-type-maintenance/collection-type-maintenance";
import type { CollectionTypeOptionResponseDto, DisbursementTypeOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  CollectionTypeLookupOption,
  CollectionTypeLookupQuery,
} from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeLookupTypes";
import type { CollectionTypeMaintenanceKind } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";

const CollectionTypeLookupApiPaths: Record<CollectionTypeMaintenanceKind, string> = {
  collection: "/maintenance/financial-management/collection-types/options",
  disbursement: "/maintenance/financial-management/disbursement-types/options",
};

export async function fetchCollectionTypeLookupOptions(
  query: CollectionTypeLookupQuery = {},
  kind: CollectionTypeMaintenanceKind = "collection",
): Promise<CollectionTypeLookupOption[]> {
  if (kind === "collection" && query.includeReceiptTypes) {
    const response = await ApiClient.get<{ options: Array<Omit<CollectionTypeOptionResponseDto, "type"> & { type: string }> }>(
      CollectionTypeLookupApiPaths.collection,
      { params: { status: query.status || "ACTIVE", search: query.search || undefined, includeReceiptTypes: true } },
    );
    return response.data.options.map(mapCollectionTypeToLookupOption);
  }

  if (kind === "collection") {
    const response = await collectionTypeControllerFindOptionsV1({
      status: query.status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
      search: query.search || undefined,
    });
    return response.options.map(mapCollectionTypeToLookupOption);
  }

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
  option: Omit<CollectionTypeOptionResponseDto | DisbursementTypeOptionResponseDto, "type"> & { type: string },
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
