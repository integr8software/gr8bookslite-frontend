import { parsePurchaseOrderImportRows } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderImportData";
import { createBlankGoodsIssueLineEntry, GoodsIssueResponsibilityCenterOptions, GoodsIssueUomOptions } from "@gr8books/frontend/products/books/data/inventory/goods-issue/GoodsIssueData";
import { createBlankGoodsReceiptLineEntry, GoodsReceiptResponsibilityCenterOptions, GoodsReceiptUomOptions } from "@gr8books/frontend/products/books/data/inventory/goods-receipt/GoodsReceiptData";
import type { GoodsIssueLineEntry } from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";
import type { GoodsReceiptLineEntry } from "@gr8books/frontend/products/books/types/inventory/goods-receipt/GoodsReceiptTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { validateGoodsDetailImport } from "@gr8books/frontend/products/books/validations/inventory/GoodsDetailImportValidation";

export type GoodsDetailKind = "issue" | "receipt";
export type GoodsDetailLine = GoodsIssueLineEntry | GoodsReceiptLineEntry;
export type GoodsDetailField = Exclude<keyof GoodsIssueLineEntry | keyof GoodsReceiptLineEntry, "id">;
export type GoodsDetailColumn = { id: GoodsDetailField; label: string };
export type GoodsDetailMapping = Record<GoodsDetailField, number>;
export const parseGoodsDetailRows = parsePurchaseOrderImportRows;

const masterFields = new Set<GoodsDetailField>(["itemCode", "barcode", "itemCategory", "unitCost", "amount"]);
const numericFields = new Set<GoodsDetailField>(["stockQuantity", "issueQuantity", "receivedQuantity", "remainingQuantity"]);
const aliases: Partial<Record<GoodsDetailField, string[]>> = {
  itemName: ["item code", "item no", "item number", "item", "name", "description", "sku", "product", "product name", "item code or name"],
  issueQuantity: ["gi qty", "gi quantity", "issue qty", "issue quantity", "qty", "quantity", "issued qty"],
  receivedQuantity: ["gr qty", "gr quantity", "receipt qty", "received qty", "received quantity", "recv qty", "qty", "quantity"],
  stockQuantity: ["stock qty", "stock quantity", "on hand", "on hand qty"],
  remainingQuantity: ["remaining qty", "balance qty", "rem qty"],
  responsibilityCenter: ["res center", "res ctr", "resp center", "responsibility centre", "cost center", "cost centre"],
  lotNo: ["lot", "lot number", "batch", "batch no"],
  serialNo: ["serial", "serial number", "sn"],
  referenceNo: ["ref", "ref no", "reference", "reference number"],
  uom: ["unit", "unit of measure", "unit of measurement"],
  mfgDate: ["manufacturing date", "manufacture date", "mfg dt"],
  expirationDate: ["expiry date", "expiry", "exp date", "exp dt"],
};
const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase().replace(/[^a-z0-9]/g, "");

export function goodsDetailImportColumns(columns: GoodsDetailColumn[]): GoodsDetailColumn[] {
  return columns.filter(({ id }) => !masterFields.has(id)).map((column) => column.id === "itemName" ? { ...column, label: "Item Code / Item Name" } : column);
}

export function emptyGoodsDetailMapping(columns: GoodsDetailColumn[]): GoodsDetailMapping {
  return Object.fromEntries(columns.map(({ id }) => [id, -1])) as GoodsDetailMapping;
}

function editDistance(first: string, second: string): number {
  const previous = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let i = 1; i <= first.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= second.length; j += 1) {
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + (first[i - 1] === second[j - 1] ? 0 : 1));
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[second.length];
}

function headerScore(header: string, names: string[]): number {
  const value = normalize(header);
  if (!value) return 0;
  if (names.includes(value)) return 100;
  if (value.length >= 4 && names.some((name) => name.startsWith(value) || value.startsWith(name))) return 75;
  const distance = Math.min(...names.map((name) => editDistance(value, name)));
  if (value.length >= 5 && distance <= 2) return 60 - distance;
  return 0;
}

export function suggestGoodsDetailMapping(headers: string[], columns: GoodsDetailColumn[]): GoodsDetailMapping {
  const mapping = emptyGoodsDetailMapping(columns);
  const used = new Set<number>();
  for (const column of columns) {
    const names = [column.label.replaceAll("*", ""), column.id, ...(aliases[column.id] ?? [])].map(normalize);
    const scored = headers.map((header, index) => ({ index, score: used.has(index) ? 0 : headerScore(header, names) })).sort((a, b) => b.score - a.score);
    if (scored[0]?.score && scored[0].score > (scored[1]?.score ?? 0)) { mapping[column.id] = scored[0].index; used.add(scored[0].index); }
  }
  return mapping;
}

export function previewGoodsDetailRows(source: string[][], mapping: GoodsDetailMapping, hasHeader: boolean, kind: GoodsDetailKind, columns: GoodsDetailColumn[], items: ItemRecord[], confirmed: Record<number, string> = {}, excluded: number[] = []) {
  return source.slice(hasHeader ? 1 : 0).map((cells, index) => {
    const row = index + (hasHeader ? 2 : 1);
    const values = Object.fromEntries(columns.filter(({ id }) => !masterFields.has(id)).map(({ id }) => [id, mapping[id] >= 0 ? (cells[mapping[id]] ?? "").trim() : ""])) as Partial<Record<GoodsDetailField, string>>;
    const query = values.itemName ?? "";
    const normalizedQuery = normalize(query);
    const availableItems = items.filter((item) => item.status === "Active");
    const exact = normalizedQuery ? availableItems.filter((item) => normalize(item.code) === normalizedQuery || normalize(item.name) === normalizedQuery) : [];
    const candidates = (exact.length ? exact : normalizedQuery ? availableItems.filter((item) => normalize(item.code).includes(normalizedQuery) || normalize(item.name).includes(normalizedQuery)) : []).slice(0, 25);
    const matched = candidates.find((item) => item.id === confirmed[row]) ?? (exact.length === 1 ? exact[0] : undefined);
    const quantityField = kind === "issue" ? "issueQuantity" : "receivedQuantity";
    const quantity = Number((values[quantityField] ?? "").replaceAll(",", ""));
    const uomOptions = kind === "issue" ? GoodsIssueUomOptions : GoodsReceiptUomOptions;
    const centerOptions = kind === "issue" ? GoodsIssueResponsibilityCenterOptions : GoodsReceiptResponsibilityCenterOptions;
    const uom = uomOptions.find((option) => normalize(option.value) === normalize(values.uom ?? ""));
    const center = centerOptions.find((option) => normalize(option.value) === normalize(values.responsibilityCenter ?? ""));
    const error = excluded.includes(row) ? "Removed by user"
      : !query ? "Enter an Item Code or Item Name."
      : !candidates.length ? "No matching active item."
      : !matched ? "Confirm an item match."
      : validateGoodsDetailImport(values, quantityField, numericFields, Boolean(uom), Boolean(center));
    const overrides = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== "")) as Partial<GoodsIssueLineEntry & GoodsReceiptLineEntry>;
    if (matched) {
      overrides.itemCode = matched.code;
      overrides.barcode = matched.barcode;
      overrides.itemName = matched.name;
      overrides.itemCategory = matched.category;
      overrides.unitCost = matched.costPrice.toFixed(2);
      overrides.amount = Number.isFinite(quantity) ? (quantity * matched.costPrice).toFixed(2) : "0.00";
      overrides.uom = (uom?.value ?? matched.uom) || "PCS";
      overrides.responsibilityCenter = center?.value ?? matched.responsibilityCenter ?? "";
      overrides.lotNo = values.lotNo || matched.defaultLotNo;
      if (kind === "issue") {
        overrides.brand = values.brand || matched.brand;
        overrides.model = values.model || matched.model;
      }
    }
    const details = kind === "issue"
      ? createBlankGoodsIssueLineEntry(overrides as Partial<GoodsIssueLineEntry>)
      : createBlankGoodsReceiptLineEntry(overrides as Partial<GoodsReceiptLineEntry>);
    return { row, query, values, candidates, matched, details, line: error ? undefined : details, error };
  }).filter((entry) => Object.values(entry.values).some((value) => value));
}

export function mergeGoodsDetailRows<T extends GoodsDetailLine>(rows: T[], imported: T[]): T[] {
  if (!imported.length) return rows;
  const last = rows.at(-1);
  return [...(last && !last.itemCode.trim() && !last.itemName.trim() ? rows.slice(0, -1) : rows), ...imported];
}
