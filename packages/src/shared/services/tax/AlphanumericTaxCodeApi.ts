import { taxControllerListTaxesV1 } from "@gr8books/frontend/shared/generated/api/tax/tax";
import type {
  AlphanumericTaxCode,
  AlphanumericTaxCodeListQuery,
} from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { TaxResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export const AlphanumericTaxCodeQueryKeys = {
  all: () => ["alphanumericTaxCodes"] as const,
  list: (query: AlphanumericTaxCodeListQuery = {}) => ["alphanumericTaxCodes", "list", query] as const,
};

export async function fetchAlphanumericTaxCodes(query: AlphanumericTaxCodeListQuery = {}) {
  const response = await taxControllerListTaxesV1(query);

  return (response.taxCodes ?? response.taxes ?? []).map(mapGeneratedAlphanumericTaxCode);
}

function mapGeneratedAlphanumericTaxCode(tax: TaxResponseDto): AlphanumericTaxCode {
  return {
    ...tax,
    id: String(tax.id),
  };
}
