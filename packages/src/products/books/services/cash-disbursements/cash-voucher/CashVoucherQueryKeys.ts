import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";

export const CashVoucherQueryKeys = {
  cashVoucherCandidates: (activeCompanyId: number | null, activeBranchId: number | null, sourceCaNo: string) =>
    ["cash-advance-workflow", "cash-voucher-candidates", activeCompanyId, activeBranchId, sourceCaNo] as const,
  all: ["cash-voucher"] as const,
  records: (companyId?: number | null, branchUnitId?: number | null, query?: unknown) =>
    [...CashVoucherQueryKeys.all, "records", companyId, branchUnitId, query] as const,
  record: (id: string, companyId?: number | null, branchUnitId?: number | null) =>
    [...CashVoucherQueryKeys.all, "detail", id, companyId, branchUnitId] as const,
  transactionNo: (companyId?: number | null, branchUnitId?: number | null) =>
    [...CashVoucherQueryKeys.all, "transaction-no", companyId, branchUnitId] as const,
  lookups: () => [...CashVoucherQueryKeys.all, QueryLookupScope] as const,
  parties: (companyId?: number | null) => [...CashVoucherQueryKeys.all, QueryLookupScope, "parties", companyId] as const,
  accounts: (companyId?: number | null) => [...CashVoucherQueryKeys.all, QueryLookupScope, "accounts", companyId] as const,
  responsibilityCenters: (companyId?: number | null) =>
    [...CashVoucherQueryKeys.all, QueryLookupScope, "responsibility-centers", companyId] as const,
  terms: (companyId?: number | null) => [...CashVoucherQueryKeys.all, QueryLookupScope, "terms", companyId] as const,
  defaultAccounts: (companyId?: number | null) => [...CashVoucherQueryKeys.all, QueryLookupScope, "default-accounts", companyId] as const,
  disbursementTypes: (companyId?: number | null) => [...CashVoucherQueryKeys.all, QueryLookupScope, "expense-types", companyId] as const,
  voucherMaintenanceTypes: (companyId?: number | null) => ["voucher-maintenance-types", companyId] as const,
  referenceCashAdvances: (companyId?: number | null, cashAdvanceNumbers?: unknown) =>
    [...CashVoucherQueryKeys.all, "reference-cash-advances", companyId, cashAdvanceNumbers] as const,
  referenceReplenishments: (companyId?: number | null, replenishmentNumbers?: unknown) =>
    [...CashVoucherQueryKeys.all, "reference-replenishments", companyId, replenishmentNumbers] as const,
};
