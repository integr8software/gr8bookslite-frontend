import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import {
  ApiStatusByStatus,
  mapCreateMasterPlanAndPackageDto,
  mapMasterPlanAndPackageRecord,
  mapMasterPlanAndPackagesResponse,
} from "@gr8books/frontend/platform/services/master/plan-and-packages/MasterPlanAndPackageApiMappers";
import type {
  MasterPlanAndPackageCreateModel,
  MasterPlanAndPackageCreateResult,
  MasterPlanAndPackageFormValues,
  MasterPlanAndPackagesData,
  MasterPlanAndPackagesListModel,
  MasterPlanAndPackageStatus,
} from "@gr8books/frontend/platform/types/master/plan-and-packages/MasterPlanAndPackageTypes";

export type MasterPlanAndPackageUpdateModel = {
  recordId: string;
  formValues: MasterPlanAndPackageFormValues;
};

export type MasterPlanAndPackageUpdateStatusModel = {
  recordId: string;
  isActive: boolean;
  status?: MasterPlanAndPackageStatus;
};

export async function getMasterPlanAndPackages() {
  const response = await ApiClient.get<MasterPlanAndPackagesData>("/master/plan-and-packages");

  return mapMasterPlanAndPackagesResponse(response.data) satisfies MasterPlanAndPackagesListModel;
}

export async function createMasterPlanAndPackage(model: MasterPlanAndPackageCreateModel) {
  const response = await ApiClient.post<MasterPlanAndPackageCreateResult>(
    "/master/plan-and-packages",
    mapCreateMasterPlanAndPackageDto(model.formValues),
  );

  return {
    message: response.data.message,
    plan: mapMasterPlanAndPackageRecord(response.data.plan),
  };
}

export async function updateMasterPlanAndPackage(model: MasterPlanAndPackageUpdateModel) {
  const response = await ApiClient.patch<MasterPlanAndPackageCreateResult>(
    `/master/plan-and-packages/${model.recordId}`,
    mapCreateMasterPlanAndPackageDto(model.formValues),
  );

  return {
    message: response.data.message,
    plan: mapMasterPlanAndPackageRecord(response.data.plan),
  };
}

export async function updateMasterPlanAndPackageStatus(model: MasterPlanAndPackageUpdateStatusModel) {
  const apiStatus = model.status ? ApiStatusByStatus[model.status] : undefined;
  const response = await ApiClient.patch<MasterPlanAndPackageCreateResult>(`/master/plan-and-packages/${model.recordId}/status`, {
    isActive: model.isActive,
    ...(apiStatus ? { status: apiStatus } : {}),
  });

  return {
    message: response.data.message,
    plan: mapMasterPlanAndPackageRecord(response.data.plan),
  };
}
