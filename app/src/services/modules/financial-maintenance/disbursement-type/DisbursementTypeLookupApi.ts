import { ApiClient } from "@/app/src/services/shared/api/ApiClient";
import type { DisbursementTypeOptionResponseDto } from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import type {
  DisbursementTypeLookupOption,
  DisbursementTypeLookupQuery,
} from "@/app/src/types/modules/financial-maintenance/disbursement-type/DisbursementTypeLookupTypes";
import type { DisbursementTypeMaintenanceKind } from "@/app/src/types/modules/financial-maintenance/disbursement-type/DisbursementTypeTypes";

const DisbursementTypeLookupApiPaths: Record<DisbursementTypeMaintenanceKind, string> = {
  collection: "/maintenance/financial-management/collection-types/options",
  disbursement: "/maintenance/financial-management/disbursement-types/options",
};

export async function fetchDisbursementTypeLookupOptions(
  query: DisbursementTypeLookupQuery = {},
  kind: DisbursementTypeMaintenanceKind = "disbursement",
): Promise<DisbursementTypeLookupOption[]> {
  const response = await ApiClient.get<{ options: DisbursementTypeOptionResponseDto[] }>(
    DisbursementTypeLookupApiPaths[kind],
    {
      params: {
        status: query.status || "ACTIVE",
        search: query.search || undefined,
      },
    },
  );

  return (response.data.options ?? []).map(mapDisbursementTypeToLookupOption);
}

export function mapDisbursementTypeToLookupOption(
  option: DisbursementTypeOptionResponseDto,
): DisbursementTypeLookupOption {
  const description =
    option.description?.trim() && option.description.trim().toLowerCase() !== option.defaultAccountName.trim().toLowerCase()
      ? option.description.trim()
      : option.accountTitle?.trim() && option.accountTitle.trim().toLowerCase() !== option.defaultAccountName.trim().toLowerCase()
        ? option.accountTitle.trim()
        : "";

  return {
    id: option.id,
    type: option.type,
    defaultAccountName: option.defaultAccountName,
    accountCode: option.accountCode ?? "",
    accountTitle: option.accountTitle ?? "",
    chartAccountId: option.chartAccountId,
    accountType: option.accountType,
    accountNature: option.accountNature,
    status: option.status,
    label: option.accountCode || "",
    name: option.defaultAccountName,
    value: option.defaultAccountName,
    description,
  };
}
