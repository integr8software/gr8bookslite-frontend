import { ItemsHref } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";

export const BasicItemTypeParam = "basic";

/** Keeps the Item Master tab across pages when the plan has both item tabs. */
export function createItemHref(path: "" | "/add" | `/view/${string}` | `/edit/${string}`, isBasicItem: boolean) {
  return `${ItemsHref}${path}${isBasicItem ? `?type=${BasicItemTypeParam}` : ""}`;
}
