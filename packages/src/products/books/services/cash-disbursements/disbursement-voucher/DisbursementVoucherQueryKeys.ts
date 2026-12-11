import { QueryLookupScope } from "@gr8books/frontend/shared/constants/query/QueryKeyConstants";

export const DisbursementVoucherQueryKeys = {
  disbursementVoucherCandidates: (activeCompanyId: number | null, activeBranchId: number | null, sourceCaNo: string) =>
    ["cash-advance-workflow", "disbursement-voucher-candidates", activeCompanyId, activeBranchId, sourceCaNo] as const,
  all: ["disbursement-voucher"] as const,
  records: (companyId?: number | null, branchUnitId?: number | null, query?: unknown) =>
    [...DisbursementVoucherQueryKeys.all, "records", companyId, branchUnitId, query] as const,
  record: (id: string, companyId?: number | null, branchUnitId?: number | null) =>
    [...DisbursementVoucherQueryKeys.all, "detail", id, companyId, branchUnitId] as const,
  transactionNo: (companyId?: number | null, branchUnitId?: number | null) =>
    [...DisbursementVoucherQueryKeys.all, "transaction-no", companyId, branchUnitId] as const,
  lookups: () => [...DisbursementVoucherQueryKeys.all, QueryLookupScope] as const,
  parties: (companyId?: number | null) => [...DisbursementVoucherQueryKeys.all, QueryLookupScope, "parties", companyId] as const,
  accounts: (companyId?: number | null) => [...DisbursementVoucherQueryKeys.all, QueryLookupScope, "accounts", companyId] as const,
  responsibilityCenters: (companyId?: number | null) =>
    [...DisbursementVoucherQueryKeys.all, QueryLookupScope, "responsibility-centers", companyId] as const,
  terms: (companyId?: number | null) => [...DisbursementVoucherQueryKeys.all, QueryLookupScope, "terms", companyId] as const,
  disbursementTypes: (companyId?: number | null) => [...DisbursementVoucherQueryKeys.all, QueryLookupScope, "expense-types", companyId] as const,
  voucherMaintenanceTypes: (companyId?: number | null) => ["voucher-maintenance-types", companyId] as const,
  referenceCashAdvances: (companyId?: number | null, cashAdvanceNumbers?: unknown) =>
    [...DisbursementVoucherQueryKeys.all, "reference-cash-advances", companyId, cashAdvanceNumbers] as const,
  referenceReplenishments: (companyId?: number | null, replenishmentNumbers?: unknown) =>
    [...DisbursementVoucherQueryKeys.all, "reference-replenishments", companyId, replenishmentNumbers] as const,
};
