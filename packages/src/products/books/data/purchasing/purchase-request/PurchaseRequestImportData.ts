import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PurchaseRequestItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { createPurchaseRequestId, emptyPurchaseRequestItem } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import { PurchaseRequestPasteColumnFields, resolvePurchaseRequestPasteField } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";

export type PurchaseRequestImportField = (typeof PurchaseRequestPasteColumnFields)[number];
export type PurchaseRequestImportMapping = Record<PurchaseRequestImportField, number>;
export const purchaseRequestImportFields = PurchaseRequestPasteColumnFields.map((id) => ({ id, label: ({ itemCode: "Item Code", barcode: "Barcode", description: "Description", uom: "UOM", quantity: "Qty", lotNo: "Lot No", cost: "Unit Cost", responsibilityCenter: "Responsibility Center" } as Record<PurchaseRequestImportField, string>)[id] }));

export function emptyPurchaseRequestImportMapping(): PurchaseRequestImportMapping {
  return Object.fromEntries(PurchaseRequestPasteColumnFields.map((field) => [field, -1])) as PurchaseRequestImportMapping;
}

export function suggestPurchaseRequestImportMapping(headers: string[]): PurchaseRequestImportMapping {
  const mapping = emptyPurchaseRequestImportMapping();
  headers.forEach((header, index) => {
    const field = resolvePurchaseRequestPasteField(header);
    if (field && mapping[field] < 0) mapping[field] = index;
  });
  return mapping;
}

export function parsePurchaseRequestImportRows(text: string): string[][] {
  text = text.replace(/^\uFEFF/, "");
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

const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase();
export type PurchaseRequestImportPreview = { row: number; source: string; candidates: Array<{ id: string; name: string; kind: "item" | "service" }>; item?: PurchaseRequestItem; error: string };

export function previewPurchaseRequestImportRows(source: string[][], mapping: PurchaseRequestImportMapping, hasHeader: boolean, purchaseType: string | undefined, items: ItemRecord[], services: ServiceMaintenanceOptionResponseDto[], centers: ResponsibilityCenter[], defaultCenter?: { id: string; name: string }, confirmed: Record<number, string> = {}, excluded: number[] = []): PurchaseRequestImportPreview[] {
  const type = normalize(purchaseType ?? "");
  const allowItems = type !== "services";
  const allowServices = type.includes("services");
  return source.slice(hasHeader ? 1 : 0).map((cells, index) => {
    const row = index + (hasHeader ? 2 : 1);
    const get = (field: PurchaseRequestImportField) => mapping[field] >= 0 ? (cells[mapping[field]] ?? "").trim() : "";
    const sourceName = get("description") || get("itemCode") || get("barcode");
    const query = normalize(sourceName);
    const itemMatches = allowItems && query ? items.filter((item) => [item.name, item.code, item.barcode].some((value) => normalize(value ?? "") === query)) : [];
    const serviceMatches = allowServices && query ? services.filter((service) => normalize(service.serviceName || service.name) === query) : [];
    const hasExactMatch = itemMatches.length + serviceMatches.length > 0;
    const itemCandidates = (hasExactMatch || !allowItems || !query ? itemMatches : items.filter((item) => [item.name, item.code, item.barcode].some((value) => normalize(value ?? "").includes(query)))).slice(0, 25).map((item) => ({ id: item.id, name: item.name, kind: "item" as const }));
    const serviceCandidates = (hasExactMatch || !allowServices || !query ? serviceMatches : services.filter((service) => normalize(service.serviceName || service.name).includes(query))).slice(0, 25).map((service) => ({ id: service.id ?? "", name: service.serviceName || service.name, kind: "service" as const }));
    const candidates = [...itemCandidates, ...serviceCandidates];
    const selected = candidates.find((candidate) => `${candidate.kind}:${candidate.id}` === confirmed[row]) ?? (itemMatches.length + serviceMatches.length === 1 ? candidates[0] : undefined);
    const centerName = get("responsibilityCenter");
    const center = centerName ? centers.find((candidate) => candidate.status === "Active" && (normalize(candidate.name) === normalize(centerName) || normalize(candidate.code) === normalize(centerName))) : undefined;
    const quantityText = get("quantity").replace(/,/g, "");
    const costText = get("cost").replace(/[,₱$\s]/g, "");
    const quantity = Number(quantityText);
    const matchedItem = selected?.kind === "item" ? items.find((item) => item.id === selected.id) : undefined;
    const cost = costText ? Number(costText) : Number(matchedItem?.costPrice) || 0;
    let error = "";
    if (excluded.includes(row)) error = "Removed by user";
    else if (!query) error = "Enter an item or service description.";
    else if (!selected) error = "Confirm a matching item or service.";
    else if (!quantityText || !Number.isFinite(quantity) || quantity <= 0) error = "Enter a valid quantity.";
    else if (!Number.isFinite(cost) || cost < 0) error = "Enter a valid unit cost.";
    else if (centerName && !center) error = "Match the responsibility center.";
    const item: PurchaseRequestItem | undefined = error ? undefined : {
      ...emptyPurchaseRequestItem,
      id: createPurchaseRequestId("item"),
      itemId: matchedItem?.id ?? "",
      serviceMaintenanceId: selected?.kind === "service" ? selected.id : "",
      itemCode: matchedItem?.code ?? "",
      barcode: matchedItem?.barcode ?? "",
      description: selected?.name ?? "",
      uom: selected?.kind === "service" ? "" : get("uom") || matchedItem?.uom || "PC",
      quantity,
      lotNo: get("lotNo"),
      cost,
      responsibilityCenterId: center?.id ?? matchedItem?.responsibilityCenterId ?? defaultCenter?.id ?? "",
      responsibilityCenter: center?.name ?? matchedItem?.responsibilityCenter ?? defaultCenter?.name ?? "",
    };
    return { row, source: sourceName, candidates, item, error };
  });
}

export function mergePurchaseRequestImportedItems(rows: PurchaseRequestItem[], imported: PurchaseRequestItem[]): PurchaseRequestItem[] {
  if (!imported.length) return rows;
  const last = rows[rows.length - 1];
  const replaceBlank = last && !last.itemId && !last.serviceMaintenanceId && !last.itemCode.trim() && !last.description.trim();
  return [...(replaceBlank ? rows.slice(0, -1) : rows), ...imported];
}
