import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { createBlankDeliveryReceiptLineEntry } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { createReceivingReportLine } from "@gr8books/frontend/products/books/data/inventory/receiving-report/ReceivingReportData";
import type { DeliveryReceiptLineEntry } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { ReceivingReportLine } from "@gr8books/frontend/products/books/types/inventory/receiving-report/ReceivingReportTypes";

export type InventoryImportKind = "delivery" | "receiving";
export type InventoryImportField = "itemName" | "uom" | "sourceQty" | "receiptQty" | "unitCost";
export type InventoryImportMapping = Record<InventoryImportField, number>;
export type InventoryImportLine = { item: ItemRecord; uom: string; sourceQty: number; receiptQty: number; unitCost: number };

const normalize = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
const normalizeHeader = (value: string) => normalize(value).replace(/[^a-z0-9]/g, "");

export function inventoryImportFields(kind: InventoryImportKind) {
  return [
    { id: "itemName" as const, label: "Item Name", aliases: ["item name", "item code", "itemcode", "sku", "name", "description"] },
    { id: "uom" as const, label: "UOM", aliases: ["uom", "unit of measure", "unit"] },
    { id: "sourceQty" as const, label: kind === "delivery" ? "SO Qty" : "PO Qty", aliases: kind === "delivery" ? ["so qty", "so quantity", "sales order qty"] : ["po qty", "po quantity", "purchase order qty"] },
    { id: "receiptQty" as const, label: kind === "delivery" ? "DR Qty" : "RR Qty", aliases: kind === "delivery" ? ["dr qty", "dr quantity", "delivery qty"] : ["rr qty", "rr quantity", "received qty"] },
    ...(kind === "receiving" ? [{ id: "unitCost" as const, label: "UC / Unit Cost", aliases: ["uc", "unit cost", "unitcost", "cost"] }] : []),
  ];
}

export function suggestInventoryImportMapping(headers: string[], kind: InventoryImportKind): InventoryImportMapping {
  const mapping: InventoryImportMapping = { itemName: -1, uom: -1, sourceQty: -1, receiptQty: -1, unitCost: -1 };
  const used = new Set<number>();
  for (const field of inventoryImportFields(kind)) {
    const index = headers.findIndex((header, position) => !used.has(position) && field.aliases.some((alias) => normalizeHeader(header) === normalizeHeader(alias)));
    if (index >= 0) { mapping[field.id] = index; used.add(index); }
  }
  return mapping;
}

export function previewInventoryImportRows(source: string[][], mapping: InventoryImportMapping, hasHeader: boolean, kind: InventoryImportKind, items: ItemRecord[], confirmed: Record<number, string>, excluded: number[]) {
  return source.slice(hasHeader ? 1 : 0).map((cells, index) => {
    const row = index + (hasHeader ? 2 : 1);
    const get = (field: InventoryImportField) => mapping[field] >= 0 ? (cells[mapping[field]] ?? "").trim() : "";
    const name = get("itemName");
    const query = normalize(name);
    const exact = query ? items.filter((item) => normalize(item.code) === query || normalize(item.name) === query) : [];
    const candidates = exact.length ? exact : query ? items.filter((item) => normalize(item.code).includes(query) || normalize(item.name).includes(query)).slice(0, 25) : [];
    const selected = candidates.find((item) => item.id === confirmed[row]) ?? (exact.length === 1 ? exact[0] : undefined);
    const sourceQtyText = get("sourceQty");
    const receiptQtyText = get("receiptQty");
    const unitCostText = get("unitCost");
    const sourceQty = Number(sourceQtyText.replaceAll(",", ""));
    const receiptQty = Number(receiptQtyText.replaceAll(",", ""));
    const unitCost = Number(unitCostText.replaceAll(",", ""));
    const error = excluded.includes(row) ? "Removed by user"
      : !name ? "Enter an Item Name or Item Code."
      : !candidates.length ? "No matching item."
      : !selected ? "Confirm an item match."
      : !sourceQtyText || !Number.isFinite(sourceQty) || sourceQty < 0 ? `${kind === "delivery" ? "SO" : "PO"} Qty must be zero or greater.`
      : !receiptQtyText || !Number.isFinite(receiptQty) || receiptQty <= 0 ? `${kind === "delivery" ? "DR" : "RR"} Qty must be greater than zero.`
      : kind === "receiving" && (!unitCostText || !Number.isFinite(unitCost) || unitCost < 0) ? "Unit Cost must be zero or greater."
      : "";
    const line: InventoryImportLine | undefined = !error && selected ? { item: selected, uom: get("uom") || selected.uom || "PC", sourceQty, receiptQty, unitCost: kind === "receiving" ? unitCost : 0 } : undefined;
    return { row, name, sourceQtyText, receiptQtyText, unitCostText, candidates, line, error };
  });
}

export function mergeImportedDeliveryReceiptLines(rows: DeliveryReceiptLineEntry[], imported: InventoryImportLine[], warehouse: string): DeliveryReceiptLineEntry[] {
  if (!imported.length) return rows;
  const previous = rows[rows.length - 1];
  const retained = previous && (!previous.itemCode.trim() || !previous.name.trim()) ? rows.slice(0, -1) : rows;
  return [...retained, ...imported.map(({ item, uom, sourceQty, receiptQty }) => createBlankDeliveryReceiptLineEntry({
    itemId: item.id,
    itemCode: item.code,
    barcode: item.barcode,
    name: item.name,
    description: item.description,
    uom,
    salesOrderQuantity: String(sourceQty),
    quantity: String(receiptQty),
    warehouse: warehouse || item.defaultWarehouse,
    responsibilityCenter: item.responsibilityCenter,
  }))];
}

export function mergeImportedReceivingReportLines(rows: ReceivingReportLine[], imported: InventoryImportLine[], warehouse: string): ReceivingReportLine[] {
  if (!imported.length) return rows;
  const previous = rows[rows.length - 1];
  const retained = previous && (!previous.itemCode.trim() || !previous.description.trim()) ? rows.slice(0, -1) : rows;
  return [...retained, ...imported.map(({ item, uom, sourceQty, receiptQty, unitCost }) => {
    const treatment = item.taxTreatment.trim().toLowerCase();
    const vatable = Boolean(treatment) && !treatment.includes("non-vat") && !treatment.includes("exempt") && !treatment.includes("zero rated") && !treatment.includes("zero-rated");
    const vatInclusive = vatable && treatment.includes("inclusive");
    const total = Math.round(receiptQty * unitCost * 100) / 100;
    const vat = vatable ? Math.round((vatInclusive ? total - total / 1.12 : total * 0.12) * 100) / 100 : 0;
    return createReceivingReportLine({
      itemCode: item.code,
      barcode: item.barcode,
      description: item.name,
      itemCategory: item.category,
      warehouse: warehouse || item.defaultWarehouse || "Laguna",
      poQty: sourceQty.toFixed(2),
      rrQty: receiptQty.toFixed(2),
      uom,
      cost: unitCost.toFixed(2),
      grossAmount: (vatInclusive ? total - vat : total).toFixed(2),
      vatAmount: vat.toFixed(2),
      netAmount: (vatInclusive ? total : total + vat).toFixed(2),
      vatable: vatable ? "True" : "False",
      vatInclusive: vatInclusive ? "True" : "False",
      responsibilityCenter: item.responsibilityCenter,
    });
  })];
}
