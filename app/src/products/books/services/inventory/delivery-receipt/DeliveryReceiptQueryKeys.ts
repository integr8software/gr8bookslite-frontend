export const DeliveryReceiptQueryKeys = {
  receipts: (companyId: number | null) => ['inventory', 'delivery-receipt', companyId] as const,
};
