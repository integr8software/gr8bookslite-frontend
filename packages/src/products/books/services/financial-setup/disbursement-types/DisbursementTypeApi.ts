import type {
  CreateDisbursementTypeDto,
  CreateDisbursementTypeDtoStatus,
  DisbursementTypeAccountOptionResponseDto,
  DisbursementTypeOptionResponseDto,
  DisbursementTypeResponseDto,
  DisbursementTypeResponseDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  DisbursementType,
  DisbursementTypeFormValues,
  DisbursementTypeListResult,
  DisbursementTypeStatus,
  DisbursementTypeMaintenanceKind,
} from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

const DisbursementTypeApiPaths: Record<DisbursementTypeMaintenanceKind, string> = {
  collection: "/financial-setup/collection-types",
  disbursement: "/financial-setup/disbursement-types",
};

export async function fetchDisbursementTypes(kind: DisbursementTypeMaintenanceKind): Promise<DisbursementTypeListResult> {
  const response = (await ApiClient.get<DisbursementTypeListApiResponse>(DisbursementTypeApiPaths[kind])).data;
  const disbursementTypes = response.defaultAccounts.map(mapApiDisbursementType);

  return {
    disbursementTypes,
    statistics: {
      totalDisbursementTypes: response.statistics?.totalDefaultAccounts ?? disbursementTypes.length,
      activeDisbursementTypes:
        response.statistics?.activeDefaultAccounts ?? disbursementTypes.filter((account) => account.status === "Active").length,
      inactiveDisbursementTypes:
        response.statistics?.inactiveDefaultAccounts ?? disbursementTypes.filter((account) => account.status === "Inactive").length,
      expenseDisbursementTypes:
        response.statistics?.expenseDefaultAccounts ?? disbursementTypes.filter((account) => account.type === "EXPENSE").length,
      // A disbursement type is always EXPENSE; the backend sends collectionDefaultAccounts as 0.
      collectionDisbursementTypes: response.statistics?.collectionDefaultAccounts ?? 0,
    },
    permissions: {
      canView: response.permissions?.canView ?? false,
      canCreate: response.permissions?.canCreate ?? false,
      canUpdate: response.permissions?.canUpdate ?? false,
      canCancel: response.permissions?.canCancel ?? false,
      canExport: response.permissions?.canExport ?? false,
      canImport: response.permissions?.canImport ?? response.permissions?.canCreate ?? false,
    },
  };
}

export async function fetchDisbursementTypeOptions(
  kind: DisbursementTypeMaintenanceKind,
  search?: string,
): Promise<DisbursementTypeOptionResponseDto[]> {
  const response = (
    await ApiClient.get<DisbursementTypeOptionApiResponse>(`${DisbursementTypeApiPaths[kind]}/options`, {
      params: { status: "ACTIVE", search: search || undefined },
    })
  ).data;

  return response.options;
}

export async function createDisbursementType(
  values: DisbursementTypeFormValues,
  kind: DisbursementTypeMaintenanceKind,
): Promise<DisbursementType> {
  const response = (await ApiClient.post<SaveDisbursementTypeApiResponse>(DisbursementTypeApiPaths[kind], toApiPayload(values))).data;

  return mapApiDisbursementType(response.defaultAccount);
}

export async function fetchDisbursementTypeAccountOptions(kind: DisbursementTypeMaintenanceKind): Promise<ModuleChartAccount[]> {
  const response = (await ApiClient.get<DisbursementTypeAccountOptionsApiResponse>(`${DisbursementTypeApiPaths[kind]}/account-options`)).data;

  return response.accounts.map((account) => ({
    ...account,
    accountName: account.accountTitle,
    normalBalance: account.normalBalance === "Debit" ? "Debit" : "Credit",
    status: account.status === "Inactive" ? "Inactive" : "Active",
  }));
}

export async function updateDisbursementType(account: DisbursementType, kind: DisbursementTypeMaintenanceKind): Promise<DisbursementType> {
  const response = (await ApiClient.patch<SaveDisbursementTypeApiResponse>(`${DisbursementTypeApiPaths[kind]}/${account.id}`, toApiPayload(account))).data;

  return mapApiDisbursementType(response.defaultAccount);
}

export async function updateDisbursementTypeStatus(account: DisbursementType, kind: DisbursementTypeMaintenanceKind): Promise<DisbursementType> {
  const response = (
    await ApiClient.patch<SaveDisbursementTypeApiResponse>(`${DisbursementTypeApiPaths[kind]}/${account.id}/status`, {
      status: mapStatusToApi(account.status),
    })
  ).data;

  return mapApiDisbursementType(response.defaultAccount);
}

function mapApiDisbursementType(account: DisbursementTypeResponseDto): DisbursementType {
  return {
    id: account.id,
    type: account.type,
    disbursementTypeName: account.defaultAccountName,
    description: account.description ?? "",
    status: mapStatusFromApi(account.status),
    expenseCoaId: account.generatedAccounts.find((generated) => generated.role === "EXPENSE")?.chartAccountId ?? "",
    generatedAccounts: account.generatedAccounts,
    createdBy: account.createdBy,
    createdAt: account.createdAt,
    updatedBy: account.updatedBy,
    updatedAt: account.updatedAt ?? undefined,
  };
}

type DisbursementTypeSavePayload = CreateDisbursementTypeDto & {
  expenseCoaId?: string;
};

function toApiPayload(account: DisbursementType | DisbursementTypeFormValues): DisbursementTypeSavePayload {
  return {
    type: account.type,
    defaultAccountName: account.disbursementTypeName.trim(),
    description: account.description.trim(),
    status: mapStatusToApi(account.status),
    expenseCoaId: account.expenseCoaId || "",
  };
}

function mapStatusFromApi(value: DisbursementTypeResponseDtoStatus): DisbursementTypeStatus {
  return value === "ACTIVE" ? "Active" : "Inactive";
}

function mapStatusToApi(value: DisbursementTypeStatus): CreateDisbursementTypeDtoStatus {
  return value === "Active" ? "ACTIVE" : "INACTIVE";
}

type DisbursementTypeListApiResponse = {
  defaultAccounts: DisbursementTypeResponseDto[];
  statistics?: {
    totalDefaultAccounts?: number;
    activeDefaultAccounts?: number;
    inactiveDefaultAccounts?: number;
    expenseDefaultAccounts?: number;
    collectionDefaultAccounts?: number;
  };
  permissions?: Partial<DisbursementTypeListResult["permissions"]>;
};

type SaveDisbursementTypeApiResponse = {
  defaultAccount: DisbursementTypeResponseDto;
};

type DisbursementTypeAccountOptionsApiResponse = {
  accounts: DisbursementTypeAccountOptionResponseDto[];
};

type DisbursementTypeOptionApiResponse = {
  options: DisbursementTypeOptionResponseDto[];
};
