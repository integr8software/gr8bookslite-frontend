export const SalesOrderQueryKeys = {
  orders: (companyId?: number | null) => ["sales", "sales-order", "orders", companyId ?? null] as const,
};
