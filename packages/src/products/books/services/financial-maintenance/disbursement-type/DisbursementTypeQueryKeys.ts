import type { DisbursementTypeMaintenanceKind } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { DisbursementTypeLookupQuery } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeLookupTypes";

export const DisbursementTypeQueryKeyPrefix = "disbursement-type" as const;

export const DisbursementTypeQueryKeys = {
  all: ((companyId?: number | null, kind?: DisbursementTypeMaintenanceKind) => {
    if (companyId !== undefined || kind !== undefined) {
      return [DisbursementTypeQueryKeyPrefix, kind ?? "disbursement", companyId ?? "no-company"] as const;
    }
    return [DisbursementTypeQueryKeyPrefix] as const;
  }) as {
    (): readonly [typeof DisbursementTypeQueryKeyPrefix];
    (companyId?: number | null, kind?: DisbursementTypeMaintenanceKind): readonly [
      typeof DisbursementTypeQueryKeyPrefix,
      DisbursementTypeMaintenanceKind,
      number | "no-company",
    ];
  },
  list: (companyId?: number | null, kind: DisbursementTypeMaintenanceKind = "disbursement") =>
    [...DisbursementTypeQueryKeys.all(companyId, kind), "list"] as const,
  accountOptions: (companyId?: number | null, kind: DisbursementTypeMaintenanceKind = "disbursement") =>
    [...DisbursementTypeQueryKeys.all(companyId, kind), "account-options"] as const,
  expenseParentOptions: (companyId?: number | null, kind: DisbursementTypeMaintenanceKind = "disbursement") =>
    [...DisbursementTypeQueryKeys.all(companyId, kind), "expense-parent-options"] as const,
  lookups: (query: DisbursementTypeLookupQuery = {}, kind: DisbursementTypeMaintenanceKind = "disbursement") =>
    [...DisbursementTypeQueryKeys.all(), kind, "options", query] as const,
};

