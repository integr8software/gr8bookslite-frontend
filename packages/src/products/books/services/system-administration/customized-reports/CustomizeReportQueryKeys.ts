export const CustomizeReportQueryKeys = {
  all: ["customize-report"] as const,
  disbursementVouchers: (companyId?: number | null, branchUnitId?: number | null) =>
    [...CustomizeReportQueryKeys.all, "dv-preview-list", companyId, branchUnitId] as const,
  disbursementVoucher: (id: string, companyId?: number | null, branchUnitId?: number | null) =>
    [...CustomizeReportQueryKeys.all, "dv-preview-record", companyId, branchUnitId, id] as const,
};
