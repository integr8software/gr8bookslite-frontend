export const JournalVoucherQueryKeys = {
  paymentSourceUsage: (companyId?: number | null, branchUnitId?: number | null) =>
    [...JournalVoucherQueryKeys.all(companyId, branchUnitId), "payment-source-usage"] as const,
  journalSource: (
    activeCompanyId: number | null,
    activeBranchId: number | null,
    sourceKind: string | undefined,
    sourceId: string,
    sourceNo: string,
  ) => ["cash-advance-workflow", "journal-source", activeCompanyId, activeBranchId, sourceKind, sourceId, sourceNo] as const,
  journalForPayment: (activeCompanyId: number | null, activeBranchId: number | null, paymentKind: string, voucherNo: string) =>
    ["cash-advance-workflow", "journal-for-payment", activeCompanyId, activeBranchId, paymentKind, voucherNo] as const,
  /** Every Journal Voucher query of every company and branch. */
  root: ["general-journal", "journal-voucher"] as const,
  all: (companyId?: number | null, branchUnitId?: number | null) =>
    [...JournalVoucherQueryKeys.root, companyId ?? "no-company", branchUnitId ?? "no-branch"] as const,
  transactionNumberPreview: (branchUnitId: number | null) => ["transaction-number-preview", "JV", branchUnitId] as const,
  lists: (companyId?: number | null, branchUnitId?: number | null) =>
    [...JournalVoucherQueryKeys.all(companyId, branchUnitId), "list"] as const,
  list: (companyId?: number | null, branchUnitId?: number | null) =>
    [...JournalVoucherQueryKeys.lists(companyId, branchUnitId), { limit: 500 }] as const,
  detail: (companyId: number | null | undefined, branchUnitId: number | null | undefined, recordId: string) =>
    [...JournalVoucherQueryKeys.all(companyId, branchUnitId), "detail", recordId] as const,
  auditTrail: (companyId: number | null | undefined, branchUnitId: number | null | undefined, recordId?: string, includeAll = false) =>
    [...JournalVoucherQueryKeys.all(companyId, branchUnitId), "audit-trail", recordId, includeAll] as const,
  lookups: (companyId?: number | null, branchUnitId?: number | null) =>
    [...JournalVoucherQueryKeys.all(companyId, branchUnitId), "lookups"] as const,
  copyFromCandidates: (
    target: string,
    companyId?: number | null,
    branchUnitId?: number | null,
    partyCode?: string | null,
    partyName?: string | null,
  ) => [...JournalVoucherQueryKeys.all(companyId, branchUnitId), "copy-from", target, partyCode ?? "", partyName ?? ""] as const,
  paymentVoucherCopyFromCandidates: (
    source: "cash-voucher" | "disbursement-voucher",
    companyId?: number | null,
    branchUnitId?: number | null,
  ) => [...JournalVoucherQueryKeys.all(companyId, branchUnitId), "copy-from", source] as const,
  records: (companyId?: number | null, branchUnitId?: number | null) => JournalVoucherQueryKeys.list(companyId, branchUnitId),
  maintenanceTypes: (companyId?: number | null) => ["journal-voucher", "maintenance-types", companyId] as const,
  voucherMaintenanceTypes: (companyId?: number | null) => ["voucher-maintenance-types", companyId] as const,
};
