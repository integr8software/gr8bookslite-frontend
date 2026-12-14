import { responsibilityCentersControllerFindOptionsV1 } from "@gr8books/frontend/shared/generated/api/responsibility-centers/responsibility-centers";
import { unitOfMeasurementControllerFindOptionsV1 } from "@gr8books/frontend/shared/generated/api/unit-of-measurement/unit-of-measurement";
import axios from "axios";
import { ApiClientError } from "@gr8books/frontend/shared/services/api/ApiClient";
import {
  itemsControllerCreateV1,
  itemsControllerCreateQuickEntryV1,
  itemsControllerFindAllV1,
  itemsControllerFindOptionsV1,
  itemsControllerGetPricingV1,
  itemsControllerUpdateV1,
  itemsControllerUpsertPricingV1,
} from "@gr8books/frontend/shared/generated/api/items/items";
import type { CreateItemBasicInfoDto, CreateItemBasicInfoDtoItemType, CreateItemsQuickEntryDto, ItemBasicInfoOptionResponseDto, ItemBasicInfoResponseDto, QuickEntryItemDtoItemType, UpsertItemPricingDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ItemInitialFormValues } from "@gr8books/frontend/products/books/data/item-management/items/ItemManagementData";
import {
  ItemActiveStatus,
  ItemInactiveStatus,
} from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ItemQuickEntryRow } from "@gr8books/frontend/products/books/types/item-management/items/ItemQuickEntryTypes";
import { calculateItemSuggestedPrice } from "@gr8books/frontend/products/books/data/item-management/items/ItemQuickEntryData";

export async function createItemsQuickEntry(rows: ItemQuickEntryRow[], taxPercentages: Record<string, number>, branchUnitId?: number | null) {
  const payload: CreateItemsQuickEntryDto = {
      ...(branchUnitId ? { branchUnitId } : {}),
      items: rows.map((row) => ({
        code: row.code.trim(), name: row.name.trim(), itemType: row.itemType as QuickEntryItemDtoItemType,
        categoryId: row.categoryId, unitOfMeasurementId: row.unitOfMeasurementId,
        brand: row.brand.trim(), cost: row.cost, wholesalePrice: row.wholesalePrice,
        wholesaleQuantity: row.wholesaleQuantity, promoPrice: row.promoPrice, discount: row.discount,
        suggestedPrice: calculateItemSuggestedPrice(row.cost, taxPercentages[row.taxTreatment] ?? 0),
        taxTreatment: row.taxTreatment,
      })),
  };
  return itemsControllerCreateQuickEntryV1(payload, { timeout: ItemsQuickEntryTimeoutMs });
}

/** Bulk quick entry can create up to 50 items in one transaction, so allow longer than the default 15s. */
const ItemsQuickEntryTimeoutMs = 60000;

/**
 * True when the request may have reached the server even though no response came back
 * (timeout, dropped connection, gateway error), so the items may already be saved.
 */
export function isItemSaveOutcomeUnknown(error: unknown) {
  if (!(error instanceof ApiClientError)) return false;
  if (error.code === "ECONNABORTED" || error.code === "ERR_NETWORK" || error.code === "ETIMEDOUT") return true;
  return error.status === undefined || error.status === 502 || error.status === 503 || error.status === 504;
}

export async function fetchItems(): Promise<ItemRecord[]> {
  return (await itemsControllerFindAllV1()).items.map(mapItem);
}

export async function fetchPurchasableItemOptions(): Promise<ItemRecord[]> {
  return (await itemsControllerFindOptionsV1()).items.map(mapItem);
}

export async function createItem(item: ItemRecord, branchUnitId?: number): Promise<ItemRecord> {
  const created = await itemsControllerCreateV1({ ...toPayload(item, branchUnitId), pricing: toPricingPayload(item) });
  return mapItem(created);
}

export async function saveItem(item: ItemRecord): Promise<ItemRecord> {
  const updated = await itemsControllerUpdateV1(item.id, toPayload(item));
  const pricing = await itemsControllerUpsertPricingV1(item.id, toPricingPayload(item));
  return mapItem({
    ...updated,
    costPrice: pricing.cost,
    wholesalePrice: pricing.wholesalePrice,
    wholesaleQuantity: pricing.wholesaleQuantity,
    promoPrice: pricing.promoPrice,
    discount: pricing.discount,
    sellingPrice: pricing.sellingPrice,
    suggestedPrice: pricing.suggestedPrice,
    taxTreatment: pricing.taxTreatment,
  });
}

export async function fetchItemPricing(id: string) {
  return itemsControllerGetPricingV1(id);
}

export async function saveItemPricing(id: string, pricing: UpsertItemPricingDto) {
  return itemsControllerUpsertPricingV1(id, pricing);
}

export async function deactivateItem(id: string) {
  await itemsControllerUpdateV1(id, { status: "INACTIVE" });
  return id;
}

function toPricingPayload(item: ItemRecord): UpsertItemPricingDto {
  return {
    cost: item.costPrice,
    wholesalePrice: item.wholesalePrice ?? 0,
    wholesaleQuantity: item.wholesaleQuantity ?? 1,
    promoPrice: item.promoPrice ?? 0,
    discount: item.discount ?? 0,
    sellingPrice: item.sellingPrice,
    suggestedPrice: item.suggestedPrice,
    taxTreatment: item.taxTreatment || null,
  };
}

function toPayload(item: ItemRecord, branchUnitId?: number): Omit<CreateItemBasicInfoDto, "pricing"> {
  return {
    suppliers: item.suppliers.map((row) => ({ supplierId: row.supplier, supplierCode: row.supplierItemCode.trim(), leadTime: row.leadTime.trim(), cost: row.lastCost, isDefault: row.isDefault })),
    code: item.code.trim(), skuCode: item.skuCode.trim(), name: item.name.trim(),
    itemType: item.itemType as CreateItemBasicInfoDtoItemType,
    barcode: item.barcode.trim(), categoryId: item.primaryCategory,
    unitOfMeasurementId: item.unitOfMeasurementId ?? item.uom,
    responsibilityCenterId: (item.responsibilityCenterId ?? item.responsibilityCenter) || null,
    brand: item.brand.trim(),
    model: item.model.trim(),
    externalReferenceCode: item.externalReferenceCode.trim(),
    description: item.description.trim(),
    tags: item.tags.map((tag) => tag.trim()),
    status: item.status === ItemActiveStatus ? "ACTIVE" : "INACTIVE",
    ...(branchUnitId ? { branchUnitId } : {}),
  };
}

function mapItem(item: ItemBasicInfoResponseDto | ItemBasicInfoOptionResponseDto): ItemRecord {
  return {
    ...ItemInitialFormValues, id: item.id, code: item.code, skuCode: item.skuCode ?? "", name: item.name,
    itemType: "itemType" in item ? item.itemType ?? "" : "",
    barcode: item.barcode ?? "", primaryCategory: item.categoryId, category: item.categoryName,
    categories: [item.categoryName], uom: item.unitOfMeasurementSymbol,
    unitOfMeasurementId: item.unitOfMeasurementId,
    responsibilityCenter: item.responsibilityCenterName,
    responsibilityCenterId: item.responsibilityCenterId ?? "",
    brand: item.brand ?? "",
    model: item.model ?? "",
    externalReferenceCode: item.externalReferenceCode ?? "",
    description: item.description ?? "",
    tags: item.tags ?? [],
    status: item.status === "INACTIVE" ? ItemInactiveStatus : ItemActiveStatus,
    costPrice: item.costPrice ?? 0,
    wholesalePrice: item.wholesalePrice ?? 0,
    wholesaleQuantity: item.wholesaleQuantity ?? 1,
    promoPrice: item.promoPrice ?? 0,
    discount: item.discount ?? 0,
    sellingPrice: item.sellingPrice ?? 0,
    suggestedPrice: item.suggestedPrice ?? 0,
    taxTreatment: item.taxTreatment ?? "",
    supplier: ("suppliers" in item ? item.suppliers : undefined)?.find((row) => row.isDefault)?.supplierName ?? "",
    suppliers: ("suppliers" in item ? item.suppliers ?? [] : []).map((row) => ({
      id: row.id,
      supplier: row.supplierId,
      supplierName: row.supplierName,
      supplierItemCode: row.supplierCode ?? "",
      leadTime: row.leadTime ?? "",
      lastCost: row.cost,
      isDefault: row.isDefault,
    })),
  };
}

export function itemSaveError(error: unknown) {
  if (axios.isAxiosError(error)) {
    const message: unknown = error.response?.data?.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.filter((value) => typeof value === "string").join(" ");
  }
  if (error instanceof Error && error.message.trim()) return error.message;
  return "Could not save the item. Please try again.";
}

export async function fetchItemReferenceOptions() {
  const [centers, units] = await Promise.all([responsibilityCentersControllerFindOptionsV1(), unitOfMeasurementControllerFindOptionsV1()]);
  return {
    centers: centers.responsibilityCenters.map((center) => ({ name: center.name, value: center.id, description: center.code })),
    units: units.units.map((unit) => ({ name: unit.name, value: unit.id, description: unit.symbol })),
  };
}

export async function fetchItemUnitOptions() {
  const response = await unitOfMeasurementControllerFindOptionsV1();
  return response.units.map((unit) => ({ name: unit.name, value: unit.id, description: unit.symbol }));
}

export async function importItems(
  rows: import("@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes").ItemImportRow[],
  branchUnitId?: number,
) {
  const { OrvalApiClient } = await import("@gr8books/frontend/shared/services/api/OrvalApiClient");
  return OrvalApiClient<{
    items: ItemBasicInfoResponseDto[];
    importedCount: number;
    failure: { row: number; message: string } | null;
  }>({
    url: "/item-management/items/import",
    method: "POST",
    data: {
      branchUnitId,
      items: rows.map((row) => ({
        code: row.code.trim(),
        name: row.name.trim(),
        itemType: row.itemType,
        categoryId: row.primaryCategory.trim(),
        unitOfMeasurementId: row.uom.trim(),
        description: row.description.trim(),
        status: row.status === "Active" ? "ACTIVE" : "INACTIVE",
        pricing: {
          cost: Number(row.cost),
          wholesalePrice: Number(row.wholesalePrice),
          wholesaleQuantity: Number(row.wholesaleQuantity),
          promoPrice: Number(row.promoPrice),
          discount: Number(row.discount),
          suggestedPrice: 0,
          taxTreatment: row.taxTreatment.trim(),
        },
      })),
    },
  });
}
