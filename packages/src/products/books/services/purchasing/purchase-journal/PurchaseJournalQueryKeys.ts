const PurchasingQueryRoot = "purchasing";
const PurchaseJournalQuerySegment = "purchase-journal";

export const PurchaseJournalQueryKeys = {
  all: () => [PurchasingQueryRoot, PurchaseJournalQuerySegment] as const,
  records: () => [PurchasingQueryRoot, PurchaseJournalQuerySegment, "records"] as const,
  record: (recordId: string) => [PurchasingQueryRoot, PurchaseJournalQuerySegment, "record", recordId] as const,
  transactionNumber: (branchUnitId?: number | null) =>
    [PurchasingQueryRoot, PurchaseJournalQuerySegment, "transaction-number", branchUnitId ?? null] as const,
};
