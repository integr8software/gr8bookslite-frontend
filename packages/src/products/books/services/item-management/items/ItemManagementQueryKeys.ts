const ItemManagementQueryRoot = "maintenance";

import type { ItemSetupKind } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";

export const ItemManagementQueryKeys = {
  importReferences: (companyId: number | null) => ["item-import-references", companyId] as const,
  itemVariations: () => [ItemManagementQueryRoot, "item-variations"] as const,
  itemBundles: () => [ItemManagementQueryRoot, "item-bundles"] as const,
  itemSuppliers: () => [ItemManagementQueryRoot, "item-suppliers"] as const,
  priceLists: () => [ItemManagementQueryRoot, "price-lists"] as const,
  items: (companyId?: number | null) =>
    [ItemManagementQueryRoot, "items", companyId ?? "no-company"] as const,
  transactionOptions: (companyId?: number | null) =>
    [ItemManagementQueryRoot, "item-transaction-options", companyId ?? "no-company"] as const,
  itemVariationOptions: () => [ItemManagementQueryRoot, "items", "variation-options"] as const,
  itemCategoryOptions: () => [ItemManagementQueryRoot, "items", "category-options"] as const,
  vendorOptions: () => [ItemManagementQueryRoot, "items", "vendor-options"] as const,
  setupRecords: (kind: ItemSetupKind) => [ItemManagementQueryRoot, kind] as const,
};
