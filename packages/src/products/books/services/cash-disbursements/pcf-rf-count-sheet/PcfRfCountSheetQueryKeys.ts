import type { PcfRfCountSheetFundType } from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";

export const PcfRfCountSheetQueryKeys = {
  all: ["pcf-rf-count-sheet"] as const,
  lists: ["pcf-rf-count-sheet", "list"] as const,
  list: (companyId: number | null, branchId: number | null) => ["pcf-rf-count-sheet", "list", companyId, branchId] as const,
  record: (id: string) => ["pcf-rf-count-sheet", "record", id] as const,
  denominations: (companyId: number | null) => ["pcf-rf-count-sheet", "denominations", companyId] as const,
  sources: (fundId: string, countDate: string, countTime: string) => ["pcf-rf-count-sheet", "sources", fundId, countDate, countTime] as const,
  duplicates: (fundType: PcfRfCountSheetFundType, fundId: string, countDate: string, excludeId?: string) =>
    ["pcf-rf-count-sheet", "duplicates", fundType, fundId, countDate, excludeId ?? null] as const,
  sheetNumber: (companyId: number | null, branchId: number | null, fundType: PcfRfCountSheetFundType) =>
    ["pcf-rf-count-sheet", "sheet-number", companyId, branchId, fundType] as const,
};
