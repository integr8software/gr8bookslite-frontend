import {
  servicesControllerCreateV1,
  servicesControllerFindAllV1,
  servicesControllerFindOptionsByTypeV1,
  servicesControllerGetAccountOptionsV1,
  servicesControllerGetNextAccountCodeV1,
  servicesControllerUpdateStatusV1,
  servicesControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/services/services";
import type {
  CreateServiceMaintenanceDto,
  CreateServiceMaintenanceDtoAccountSetupMode,
  CreateServiceMaintenanceDtoServiceType,
  CreateServiceMaintenanceDtoStatus,
  ServiceMaintenanceAccountOptionResponseDto,
  ServiceMaintenanceNextAccountCodeResponseDto,
  ServiceMaintenanceOptionResponseDto,
  ServiceMaintenanceOptionResponseDtoServiceType,
  ServiceMaintenanceResponseDto,
  ServiceMaintenanceResponseDtoAccountSetupMode,
  ServiceMaintenanceResponseDtoServiceType,
  ServiceMaintenanceResponseDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type {
  Services,
  ServicesAccountSetupMode,
  ServicesFormValues,
  ServicesListResult,
  ServicesServiceType,
  ServicesStatus,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";

export async function fetchServices(): Promise<ServicesListResult> {
  const response = await servicesControllerFindAllV1();

  return {
    services: response.services.map(mapApiService),
    statistics: {
      totalServices: response.statistics?.totalServices ?? 0,
      activeServices: response.statistics?.activeServices ?? 0,
      inactiveServices: response.statistics?.inactiveServices ?? 0,
      accountTitles: response.statistics?.accountTitles ?? 0,
    },
    permissions: {
      canView: response.permissions?.canView ?? false,
      canCreate: response.permissions?.canCreate ?? false,
      canUpdate: response.permissions?.canUpdate ?? false,
      canExport: response.permissions?.canExport ?? false,
      canImport: response.permissions?.canImport ?? response.permissions?.canCreate ?? false,
    },
  };
}

export async function fetchServicesAccountOptions(): Promise<ModuleChartAccount[]> {
  const response = await servicesControllerGetAccountOptionsV1();

  return response.accounts.map(mapApiAccountOption);
}

export async function fetchServicesOptions(
  serviceType: ServicesServiceType | "Purchases" | "Sales",
): Promise<ServiceMaintenanceOptionResponseDto[]> {
  const response = await servicesControllerFindOptionsByTypeV1(mapServiceTypeToApi(serviceType));

  return response.services;
}

export async function fetchNextServiceRevenueAccountCode(): Promise<ServiceMaintenanceNextAccountCodeResponseDto> {
  return servicesControllerGetNextAccountCodeV1();
}

export async function createServiceMaintenance(
  values: ServicesFormValues,
): Promise<Services & { message?: string }> {
  const response = await servicesControllerCreateV1(toApiServicePayload(values));

  return {
    ...mapApiService(response.service),
    message: response.message,
  };
}

export async function updateServiceMaintenance(service: Services): Promise<Services> {
  const response = await servicesControllerUpdateV1(service.id, toApiServicePayload(service));

  return mapApiService(response.service);
}

export async function updateServiceMaintenanceStatus(service: Services): Promise<Services> {
  const response = await servicesControllerUpdateStatusV1(service.id, {
    status: mapStatusToApi(service.status),
  });

  return mapApiService(response.service);
}

function mapApiService(service: ServiceMaintenanceResponseDto): Services {
  return {
    id: service.id,
    serviceName: service.serviceName,
    serviceType: mapServiceTypeFromApi(service.serviceType),
    description: service.description ?? "",
    status: mapStatusFromApi(service.status),
    accountSetupMode: mapSetupModeFromApi(service.accountSetupMode),
    revenueCoaId: service.revenueCoaId,
    revenueAccountCode: service.revenueAccountCode,
    revenueAccountTitle: service.revenueAccountTitle,
    isGeneratedRevenueAccount: service.isGeneratedRevenueAccount,
    createdBy: service.createdBy,
    createdAt: service.createdAt,
    updatedBy: service.updatedBy,
    updatedAt: service.updatedAt ?? undefined,
  };
}

function mapApiAccountOption(account: ServiceMaintenanceAccountOptionResponseDto): ModuleChartAccount {
  return {
    id: account.id,
    accountNumber: account.accountNumber,
    accountName: account.accountName,
    accountType: account.accountType ?? "Revenue",
    statementGroup: account.statementGroup ?? "Income Statement",
    statementSection: account.statementSection ?? "Income Statement",
    normalBalance: account.normalBalance ?? "Credit",
    accountCategory: account.accountCategory ?? "Detail",
    description: account.description ?? "",
    status: account.status ?? "Active",
  };
}

function toApiServicePayload(service: Services | ServicesFormValues): CreateServiceMaintenanceDto {
  return {
    serviceName: service.serviceName.trim(),
    serviceType: mapServiceTypeToApi(service.serviceType),
    description: service.description.trim(),
    status: mapStatusToApi(service.status),
    accountSetupMode: mapSetupModeToApi(service.accountSetupMode),
    revenueCoaId: service.accountSetupMode === "Existing" ? service.revenueCoaId : null,
    expenseParentCoaId:
      service.accountSetupMode === "Auto" && service.serviceType === "Purchase of Service"
        ? ("expenseParentCoaId" in service ? service.expenseParentCoaId || null : null)
        : null,
  };
}

function mapStatusFromApi(value: ServiceMaintenanceResponseDtoStatus): ServicesStatus {
  return value === "ACTIVE" ? "Active" : "Inactive";
}

function mapStatusToApi(value: ServicesStatus): CreateServiceMaintenanceDtoStatus {
  return value === "Active" ? "ACTIVE" : "INACTIVE";
}

function mapSetupModeFromApi(value: ServiceMaintenanceResponseDtoAccountSetupMode): ServicesAccountSetupMode {
  return value === "AUTO" ? "Auto" : "Existing";
}

function mapSetupModeToApi(value: ServicesAccountSetupMode): CreateServiceMaintenanceDtoAccountSetupMode {
  return value === "Auto" ? "AUTO" : "EXISTING";
}

function mapServiceTypeFromApi(
  value: ServiceMaintenanceResponseDtoServiceType | ServiceMaintenanceOptionResponseDtoServiceType,
): ServicesServiceType {
  return value === "PURCHASES" ? "Purchase of Service" : "Sale of Service";
}

function mapServiceTypeToApi(
  value: ServicesServiceType | "Purchases" | "Sales",
): CreateServiceMaintenanceDtoServiceType {
  return value === "Purchase of Service" || value === "Purchases" ? "PURCHASES" : "SALES";
}
