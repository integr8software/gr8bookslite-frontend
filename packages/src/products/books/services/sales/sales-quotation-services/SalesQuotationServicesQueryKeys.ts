export const SalesQuotationServicesQueryKeys = {
	all: ["sales", "service-quotation"] as const,
	byId: (recordId?: string | null) => ["sales", "service-quotation", "detail", recordId] as const,
	approved: () => ["sales", "service-quotation", "approved"] as const,
	byTransactionNo: (transactionNo?: string | null) => ["sales", "service-quotation", "transaction-no", transactionNo] as const,
};
