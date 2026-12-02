import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import { createSalesQuotationId, emptySalesQuotationItem, getSalesQuotationItemUpdates, recalculateSalesQuotationItem } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";

export type SalesQuotationImportField = "itemName" | "quantity" | "uom" | "unitPrice" | "discountType";
export type SalesQuotationImportMapping = Record<SalesQuotationImportField, number>;
export const salesQuotationImportFields: Array<{ id: SalesQuotationImportField; label: string; aliases: string[] }> = [
  { id: "itemName", label: "Item Name", aliases: ["item name", "itemname", "product name", "name", "itemcode", "item code", "sku", "sku code", "code"] },
  { id: "quantity", label: "Qty", aliases: ["qty", "quantity"] },
  { id: "uom", label: "UOM", aliases: ["uom", "unit of measure", "unit"] },
  { id: "unitPrice", label: "Unit Price", aliases: ["unit price", "unitprice", "item price", "price", "selling price"] },
  { id: "discountType", label: "Discount Type", aliases: ["discount type", "discount name", "discount maintenance", "discount", "discount category"] },
];

const normalize = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
const normalizeHeader = (value: string) => normalize(value).replace(/[^a-z0-9]/g, "");

export function suggestSalesQuotationImportMapping(headers: string[]): SalesQuotationImportMapping {
  const mapping: SalesQuotationImportMapping = { itemName: -1, quantity: -1, uom: -1, unitPrice: -1, discountType: -1 };
  const used = new Set<number>();
  for (const field of salesQuotationImportFields) {
    const index = headers.findIndex((header, position) => !used.has(position) && field.aliases.some((alias) => normalizeHeader(header) === normalizeHeader(alias)));
    if (index >= 0) { mapping[field.id] = index; used.add(index); }
  }
  return mapping;
}

export function parseSalesQuotationImportRows(text: string): string[][] {
  const delimiter = text.split(/\r?\n/, 1)[0]?.includes("\t") ? "\t" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') { cell += '"'; index += 1; }
      else quoted = !quoted;
    } else if (char === delimiter && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = "";
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export type SalesQuotationImportPreviewRow = { row: number; name: string; quantity: string; uom: string; unitPrice: string; discountType: string; candidates: ItemRecord[]; discountCandidates: Discount[]; matchedDiscount?: Discount; discountCanSelect: boolean; item?: SalesQuotationItem; error: string };

export function mergeSalesQuotationImportedItems(rows: SalesQuotationItem[], imported: SalesQuotationItem[]): SalesQuotationItem[] {
  if (imported.length === 0) return rows;
  const previous = rows[rows.length - 1];
  const replacePrevious = previous && (!previous.itemCode.trim() || !previous.itemName.trim());
  return [...(replacePrevious ? rows.slice(0, -1) : rows), ...imported];
}

export function previewSalesQuotationImportRows(source: string[][], mapping: SalesQuotationImportMapping, hasHeader: boolean, items: ItemRecord[], discounts: Discount[], confirmed: Record<number, string> = {}, confirmedDiscounts: Record<number, string> = {}, excluded: number[] = [], discountReadonly = false): SalesQuotationImportPreviewRow[] {
  return source.slice(hasHeader ? 1 : 0).map((cells, index) => {
    const row = index + (hasHeader ? 2 : 1);
    const get = (field: SalesQuotationImportField) => mapping[field] >= 0 ? (cells[mapping[field]] ?? "").trim() : "";
    const name = get("itemName");
    const quantity = get("quantity");
    const uom = get("uom");
    const unitPrice = get("unitPrice");
    const discountType = get("discountType");
    if (excluded.includes(row)) return { row, name, quantity, uom, unitPrice, discountType, candidates: [], discountCandidates: [], discountCanSelect: false, error: "Removed by user" };
    const query = normalize(name);
    const exactMatches = query ? items.filter((item) => normalize(item.code) === query || normalize(item.name) === query) : [];
    const candidates = exactMatches.length ? exactMatches : query ? items.filter((item) => normalize(item.code).includes(query) || normalize(item.name).includes(query)).slice(0, 25) : [];
    const selected = candidates.find((item) => item.id === confirmed[row]) ?? (exactMatches.length === 1 ? exactMatches[0] : undefined);
    const discountQuery = /^0+(?:\.0+)?%?$/.test(discountType.trim()) ? "" : normalize(discountType);
    const availableDiscounts = discounts.filter((discount) => discount.type === "Sales" && discount.status === "Active");
    const exactDiscounts = discountQuery && !discountReadonly ? availableDiscounts.filter((discount) => normalize(discount.name) === discountQuery) : [];
    const discountCandidates = exactDiscounts.length ? exactDiscounts : discountQuery && !discountReadonly ? availableDiscounts.filter((discount) => normalize(discount.name).includes(discountQuery)) : [];
    const choices = discountCandidates.length ? discountCandidates : discountQuery && !discountReadonly ? availableDiscounts : [];
    const matchedDiscount = confirmedDiscounts[row] === "none" ? undefined
      : choices.find((discount) => discount.id === confirmedDiscounts[row]) ?? (confirmedDiscounts[row] === undefined && exactDiscounts.length === 1 ? exactDiscounts[0] : undefined);
    const discountCanSelect = Boolean(discountQuery && choices.length);
    const parsedQuantity = Number(quantity.replace(/,/g, ""));
    const parsedPrice = Number(unitPrice.replace(/,/g, ""));
    const error = !name ? "Enter an Item Name or Item Code."
      : !candidates.length ? "No matching item."
      : !selected ? "Confirm an item match."
      : !Number.isFinite(parsedQuantity) || parsedQuantity <= 0 ? "Qty must be greater than zero."
      : unitPrice && (!Number.isFinite(parsedPrice) || parsedPrice < 0) ? "Unit Price must be zero or greater."
      : "";
    const item = !error && selected ? recalculateSalesQuotationItem({
      ...emptySalesQuotationItem,
      ...getSalesQuotationItemUpdates(selected),
      id: createSalesQuotationId("item"),
      quantity: parsedQuantity,
      uom: uom || selected.uom || "PC",
      itemPrice: unitPrice ? parsedPrice : selected.sellingPrice,
      ...(matchedDiscount ? {
        discountMaintenanceId: matchedDiscount.id,
        discountValueType: matchedDiscount.discountType,
        discountPercent: matchedDiscount.discountType === "Percentage" ? matchedDiscount.amount : 0,
        discountAmount: matchedDiscount.discountType === "Fixed" ? matchedDiscount.amount : 0,
      } : {}),
    }) : undefined;
    return { row, name, quantity, uom, unitPrice, discountType, candidates, discountCandidates: choices, matchedDiscount, discountCanSelect, item, error };
  });
}
