import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { PurchaseOrderItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { createBlankPurchaseOrderItem, recalculatePurchaseOrderItem } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { parsePurchaseRequestImportRows } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestImportData";

export const parsePurchaseOrderImportRows = parsePurchaseRequestImportRows;
export type PurchaseOrderImportField = "itemName" | "quantity" | "uom" | "unitPrice" | "prQuantity" | "lotNo" | "discountRate" | "color" | "brand" | "size" | "model";
export type PurchaseOrderImportMapping = Record<PurchaseOrderImportField, number>;
export const purchaseOrderImportFields: Array<{ id: PurchaseOrderImportField; label: string; aliases: string[] }> = [
  { id: "itemName", label: "Description / Item Code", aliases: ["description", "item", "item name", "item code", "sku", "product", "product name", "service", "service name"] },
  { id: "quantity", label: "PO Qty", aliases: ["po qty", "po quantity", "quantity", "qty", "order qty"] },
  { id: "uom", label: "UOM", aliases: ["uom", "unit", "unit of measure"] },
  { id: "unitPrice", label: "Price", aliases: ["price", "unit price", "unit cost", "cost", "rate"] },
  { id: "prQuantity", label: "PR Qty", aliases: ["pr qty", "pr quantity", "purchase request qty"] },
  { id: "lotNo", label: "Lot No.", aliases: ["lot", "lot no", "lot number", "batch no"] },
  { id: "discountRate", label: "Discount Rate", aliases: ["discount rate", "discount percent", "discount %"] },
  { id: "color", label: "Color", aliases: ["color", "colour"] },
  { id: "brand", label: "Brand", aliases: ["brand"] },
  { id: "size", label: "Size", aliases: ["size"] },
  { id: "model", label: "Model", aliases: ["model"] },
];

export function emptyPurchaseOrderImportMapping(): PurchaseOrderImportMapping {
  return Object.fromEntries(purchaseOrderImportFields.map(({ id }) => [id, -1])) as PurchaseOrderImportMapping;
}

const normalize = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
const normalizeHeader = (value: string) => normalize(value).replace(/[^a-z0-9]/g, "");

export function suggestPurchaseOrderImportMapping(headers: string[]): PurchaseOrderImportMapping {
  const mapping = emptyPurchaseOrderImportMapping();
  const used = new Set<number>();
  for (const field of purchaseOrderImportFields) {
    const index = headers.findIndex((header, position) => !used.has(position) && field.aliases.some((alias) => normalizeHeader(header) === normalizeHeader(alias)));
    if (index >= 0) { mapping[field.id] = index; used.add(index); }
  }
  return mapping;
}

export type PurchaseOrderImportPreviewRow = { row: number; name: string; quantityText: string; priceText: string; candidates: Array<{ id: string; name: string; kind: "item" | "service" }>; item?: PurchaseOrderItem; error: string };

export function previewPurchaseOrderImportRows(source: string[][], mapping: PurchaseOrderImportMapping, hasHeader: boolean, purchaseType: string, vatInclusiveMode: "VAT Inc" | "VAT Ex", items: ItemRecord[], services: ServiceMaintenanceOptionResponseDto[], confirmed: Record<number, string> = {}, excluded: number[] = []): PurchaseOrderImportPreviewRow[] {
  const type = normalize(purchaseType);
  const allowItems = type !== "services";
  const allowServices = type.includes("services");
  return source.slice(hasHeader ? 1 : 0).map((cells, index) => {
    const row = index + (hasHeader ? 2 : 1);
    const get = (field: PurchaseOrderImportField) => mapping[field] >= 0 ? (cells[mapping[field]] ?? "").trim() : "";
    const name = get("itemName");
    const query = normalize(name);
    const exactItems = allowItems && query ? items.filter((item) => normalize(item.name) === query || normalize(item.code) === query) : [];
    const exactServices = allowServices && query ? services.filter((service) => normalize(service.serviceName || service.name) === query) : [];
    const hasExact = exactItems.length + exactServices.length > 0;
    const itemCandidates = (hasExact || !allowItems || !query ? exactItems : items.filter((item) => normalize(item.name).includes(query) || normalize(item.code).includes(query))).slice(0, 25).map((item) => ({ id: item.id, name: item.name, kind: "item" as const }));
    const serviceCandidates = (hasExact || !allowServices || !query ? exactServices : services.filter((service) => normalize(service.serviceName || service.name).includes(query))).slice(0, 25).map((service) => ({ id: service.id ?? "", name: service.serviceName || service.name, kind: "service" as const }));
    const candidates = [...itemCandidates, ...serviceCandidates];
    const selected = candidates.find((candidate) => `${candidate.kind}:${candidate.id}` === confirmed[row]) ?? (hasExact && candidates.length === 1 ? candidates[0] : undefined);
    const matchedItem = selected?.kind === "item" ? items.find((item) => item.id === selected.id) : undefined;
    const quantityText = get("quantity");
    const priceText = get("unitPrice");
    const prQuantityText = get("prQuantity");
    const discountText = get("discountRate");
    const quantity = Number(quantityText.replaceAll(",", ""));
    const price = priceText ? Number(priceText.replace(/[,₱$\s]/g, "")) : Number(matchedItem?.sellingPrice) || Number(matchedItem?.costPrice) || Number(matchedItem?.suggestedPrice) || 0;
    const prQuantity = prQuantityText ? Number(prQuantityText.replaceAll(",", "")) : 0;
    const discountRate = discountText ? Number(discountText.replace("%", "").replaceAll(",", "")) : 0;
    const error = excluded.includes(row) ? "Removed by user"
      : !name ? "Enter an Item Name or Item Code."
      : !candidates.length ? "No matching item or service."
      : !selected ? "Confirm an item or service match."
      : !quantityText || !Number.isFinite(quantity) || quantity <= 0 ? "PO Qty must be greater than zero."
      : !Number.isFinite(price) || price < 0 ? "Price must be zero or greater."
      : !Number.isFinite(prQuantity) || prQuantity < 0 ? "PR Qty must be zero or greater."
      : !Number.isFinite(discountRate) || discountRate < 0 || discountRate > 100 ? "Discount Rate must be between 0 and 100."
      : "";
    const item = !error && selected ? recalculatePurchaseOrderItem(createBlankPurchaseOrderItem({
      itemId: matchedItem?.id ?? "",
      serviceMaintenanceId: selected.kind === "service" ? selected.id : "",
      itemCode: matchedItem?.code ?? "",
      barcode: matchedItem?.barcode ?? "",
      itemName: selected.name,
      itemCategory: matchedItem?.category ?? "",
      brand: get("brand") || matchedItem?.brand || "",
      model: get("model") || matchedItem?.model || "",
      color: get("color"),
      size: get("size"),
      lotNo: get("lotNo"),
      uom: selected.kind === "service" ? "" : get("uom") || matchedItem?.uom || "PC",
      quantity,
      prQuantity,
      cost: price,
      discountRate,
      vatInclusive: vatInclusiveMode === "VAT Inc" ? "True" : "False",
      responsibilityCenterId: matchedItem?.responsibilityCenterId ?? "",
      responsibilityCenter: matchedItem?.responsibilityCenter ?? "",
    })) : undefined;
    return { row, name, quantityText, priceText, candidates, item, error };
  });
}

export function mergePurchaseOrderImportedItems(rows: PurchaseOrderItem[], imported: PurchaseOrderItem[]): PurchaseOrderItem[] {
  if (!imported.length) return rows;
  const last = rows[rows.length - 1];
  const replaceBlank = last && !last.itemId && !last.serviceMaintenanceId && !last.itemCode.trim() && !last.itemName.trim();
  return [...(replaceBlank ? rows.slice(0, -1) : rows), ...imported];
}
