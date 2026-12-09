export const SalesInvoiceQueryKeys = {
  all: ["sales-invoice"] as const,
  numberRegister: (companyId?: number | null, branchId?: number | null) =>
    [...SalesInvoiceQueryKeys.all, "number-register", companyId ?? null, branchId ?? null] as const,
  receiptBalance: (companyId: number | null | undefined, id: string) => [...SalesInvoiceQueryKeys.all, "receipt-balance", companyId ?? null, id] as const,
};
