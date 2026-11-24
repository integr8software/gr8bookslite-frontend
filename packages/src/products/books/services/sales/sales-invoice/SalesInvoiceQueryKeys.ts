export const SalesInvoiceQueryKeys = {
  all: ["sales-invoice"] as const,
  numberRegister: (companyId?: number | null, branchId?: number | null) =>
    [...SalesInvoiceQueryKeys.all, "number-register", companyId ?? null, branchId ?? null] as const,
};
