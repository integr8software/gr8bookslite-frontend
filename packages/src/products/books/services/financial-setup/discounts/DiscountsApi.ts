import {
  discountsControllerCreateV1,
  discountsControllerFindAllV1,
  discountsControllerImportDiscountsV1,
  discountsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/discounts/discounts";
import type {
  CreateDiscountDto,
  CreateDiscountDtoStatus,
  CreateDiscountDtoType,
  CreateDiscountDtoValueType,
  DiscountResponseDto,
  DiscountResponseDtoStatus,
  DiscountResponseDtoType,
  DiscountResponseDtoValueType,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  Discount,
  DiscountsFormValues,
  DiscountsListResult,
  DiscountStatus,
  DiscountTransactionType,
  DiscountType,
} from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";

export async function fetchDiscounts(): Promise<DiscountsListResult> {
  const response = await discountsControllerFindAllV1();

  return {
    discounts: response.discounts.map(mapApiDiscount),
    statistics: response.statistics,
    permissions: {
      ...response.permissions,
      canImport: response.permissions.canImport ?? false,
    },
  };
}

export async function createDiscount(
  values: DiscountsFormValues | Discount,
): Promise<Discount & { message?: string }> {
  const response = await discountsControllerCreateV1(toApiDiscountPayload(values));

  return {
    ...mapApiDiscount(response.discount),
    message: response.message,
  };
}

export async function updateDiscount(discount: Discount): Promise<Discount> {
  const response = await discountsControllerUpdateV1(discount.id, toApiDiscountPayload(discount));

  return mapApiDiscount(response.discount);
}

export async function importDiscounts(discounts: Discount[]): Promise<Discount[]> {
  const response = await discountsControllerImportDiscountsV1({
    discounts: discounts.map(toApiDiscountPayload),
  });

  return response.discounts.map(mapApiDiscount);
}

function mapApiDiscount(discount: DiscountResponseDto): Discount {
  return {
    id: discount.id,
    name: discount.name,
    description: discount.description ?? "",
    type: mapTypeFromApi(discount.type),
    discountType: mapValueTypeFromApi(discount.valueType),
    amount: Number(discount.value),
    status: mapStatusFromApi(discount.status),
    accountId: discount.chartAccountId,
    accountCode: discount.accountCode,
    accountTitle: discount.accountTitle,
    accountGroupPath: discount.accountGroupPath,
    createdBy: discount.createdBy,
    createdAt: discount.createdAt,
    updatedBy: discount.updatedBy,
    updatedAt: discount.updatedAt,
  };
}

function toApiDiscountPayload(discount: Discount | DiscountsFormValues): CreateDiscountDto {
  return {
    name: discount.name.trim(),
    description: discount.description.trim(),
    type: mapTypeToApi(discount.type),
    valueType: mapValueTypeToApi(discount.discountType),
    value: typeof discount.amount === "string" ? Number(discount.amount) : discount.amount,
    status: mapStatusToApi(discount.status),
  };
}

function mapTypeFromApi(value: DiscountResponseDtoType): DiscountTransactionType {
  return value === "PURCHASES" ? "Purchases" : "Sales";
}

function mapTypeToApi(value: DiscountTransactionType): CreateDiscountDtoType {
  return value === "Purchases" ? "PURCHASES" : "SALES";
}

function mapValueTypeFromApi(value: DiscountResponseDtoValueType): DiscountType {
  return value === "FIXED" ? "Fixed" : "Percentage";
}

function mapValueTypeToApi(value: DiscountType): CreateDiscountDtoValueType {
  return value === "Fixed" ? "FIXED" : "PERCENTAGE";
}

function mapStatusFromApi(value: DiscountResponseDtoStatus): DiscountStatus {
  return value === "ACTIVE" ? "Active" : "Inactive";
}

function mapStatusToApi(value: DiscountStatus): CreateDiscountDtoStatus {
  return value === "Active" ? "ACTIVE" : "INACTIVE";
}
