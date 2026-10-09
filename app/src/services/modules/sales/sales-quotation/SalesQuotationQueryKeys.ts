export const SalesQuotationQueryKeys = {
	requests: (companyId?: number | null) => ["sales", "sales-quotation", "requests", companyId ?? null] as const,
};

