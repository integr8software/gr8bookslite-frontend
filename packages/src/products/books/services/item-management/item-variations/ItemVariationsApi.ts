import {
  itemVariationsControllerCreateV1,
  itemVariationsControllerFindAllV1,
  itemVariationsControllerFindOptionsV1,
  itemVariationsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/item-variations/item-variations";
import type {
  CreateItemVariationDto,
  CreateItemVariationDtoStatus,
  CreateItemVariationDtoUsage,
  ItemVariationResponseDto,
  ItemVariationResponseDtoStatus,
  ItemVariationResponseDtoUsage,
  ItemVariationValueDtoStatus,
  ItemVariationValueResponseDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  ItemVariationFormValues,
  ItemVariationRecord,
  ItemVariationStatus,
  ItemVariationUsage,
  ItemVariationValueStatus,
  ItemVariationsListResponse,
} from "@gr8books/frontend/products/books/types/item-management/item-variations/ItemVariationsTypes";
import type { ItemVariationRecord as ItemFormVariationRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";

export async function fetchItemVariations(): Promise<ItemVariationsListResponse> {
  const response = await itemVariationsControllerFindAllV1({
    timeout: 5000,
  });

  return {
    variations: response.variations.map(mapApiItemVariation),
    permissions: response.permissions,
    statistics: response.statistics,
  };
}

export async function fetchItemVariationOptions(): Promise<ItemFormVariationRecord[]> {
  const response = await itemVariationsControllerFindOptionsV1();

  return response.variations.map((variation) => ({
    id: variation.id,
    code: variation.code,
    name: variation.name,
    usage: mapUsageFromApi(variation.usage),
    values: variation.values
      .filter((value) => value.status === "ACTIVE")
      .map((value) => value.label),
    requiredOnItem: variation.requiredOnItem,
    affectsStock: variation.affectsStock,
    status: mapStatusFromApi(variation.status),
  }));
}

export async function createItemVariation(
  values: ItemVariationFormValues,
): Promise<ItemVariationRecord> {
  const response = await itemVariationsControllerCreateV1(toApiItemVariationPayload(values));

  return mapApiItemVariation(response.variation);
}

export async function updateItemVariation(
  variation: ItemVariationRecord,
): Promise<ItemVariationRecord> {
  const response = await itemVariationsControllerUpdateV1(variation.id, toApiItemVariationPayload(variation));

  return mapApiItemVariation(response.variation);
}

function mapApiItemVariation(variation: ItemVariationResponseDto): ItemVariationRecord {
  return {
    id: variation.id,
    code: variation.code,
    name: variation.name,
    usage: mapUsageFromApi(variation.usage),
    values: variation.values.map((value) => ({
      id: value.id,
      label: value.label,
      isUsed: value.isUsed,
      status: mapValueStatusFromApi(value.status),
    })),
    requiredOnItem: variation.requiredOnItem,
    affectsStock: variation.affectsStock,
    status: mapStatusFromApi(variation.status),
  };
}

function toApiItemVariationPayload(variation: ItemVariationRecord | ItemVariationFormValues): CreateItemVariationDto {
  return {
    name: variation.name.trim(),
    usage: "usage" in variation ? mapUsageToApi(variation.usage) : undefined,
    values: variation.values.map((value, index) => ({
      id: value.id,
      label: value.label.trim(),
      isUsed: value.isUsed,
      sortOrder: index + 1,
      status: mapValueStatusToApi(value.status),
    })),
    requiredOnItem: "requiredOnItem" in variation ? variation.requiredOnItem : undefined,
    affectsStock: "affectsStock" in variation ? variation.affectsStock : undefined,
    status: mapStatusToApi(variation.status),
  };
}

function mapStatusFromApi(value: ItemVariationResponseDtoStatus): ItemVariationStatus {
  return value === "ACTIVE" ? "Active" : "Inactive";
}

function mapStatusToApi(value: ItemVariationStatus): CreateItemVariationDtoStatus {
  return value === "Active" ? "ACTIVE" : "INACTIVE";
}

function mapValueStatusFromApi(value: ItemVariationValueResponseDtoStatus): ItemVariationValueStatus {
  return value === "ACTIVE" ? "Active" : "Inactive";
}

function mapValueStatusToApi(value: ItemVariationValueStatus): ItemVariationValueDtoStatus {
  return value === "Active" ? "ACTIVE" : "INACTIVE";
}

function mapUsageFromApi(value: ItemVariationResponseDtoUsage): ItemVariationUsage {
  if (value === "STOCK_CLASSIFICATION") return "Stock Classification";
  if (value === "VARIANT") return "Variant";
  return "Item Detail";
}

function mapUsageToApi(value: ItemVariationUsage): CreateItemVariationDtoUsage {
  if (value === "Stock Classification") return "STOCK_CLASSIFICATION";
  if (value === "Variant") return "VARIANT";
  return "ITEM_DETAIL";
}
