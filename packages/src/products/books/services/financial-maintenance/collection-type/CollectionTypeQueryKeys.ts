import type { CollectionTypeMaintenanceKind } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import type { CollectionTypeLookupQuery } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeLookupTypes";

export const CollectionTypeQueryKeys = {
  all: (companyId?: number | null, kind: CollectionTypeMaintenanceKind = "collection") =>
    ["collection-type", kind, companyId ?? "no-company"] as const,
  list: (companyId?: number | null, kind: CollectionTypeMaintenanceKind = "collection") =>
    [...CollectionTypeQueryKeys.all(companyId, kind), "list"] as const,
  accountOptions: (companyId?: number | null, kind: CollectionTypeMaintenanceKind = "collection") =>
    [...CollectionTypeQueryKeys.all(companyId, kind), "account-options"] as const,
  expenseParentOptions: (companyId?: number | null, kind: CollectionTypeMaintenanceKind = "collection") =>
    [...CollectionTypeQueryKeys.all(companyId, kind), "expense-parent-options"] as const,
  lookups: (query: CollectionTypeLookupQuery = {}, kind: CollectionTypeMaintenanceKind = "collection") =>
    ["collection-type", kind, "options", query] as const,
};
