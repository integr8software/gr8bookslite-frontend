import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import {
	mapCreateMasterPlanAndPackageDto,
	mapMasterPlanAndPackageRecord,
	mapMasterPlanAndPackagesResponse,
} from "@gr8books/frontend/platform/services/master/plan-and-packages/MasterPlanAndPackageApiMappers";
import type {
	MasterPlanAndPackageCreateModel,
	MasterPlanAndPackageCreateResult,
	MasterPlanAndPackagesData,
	MasterPlanAndPackagesListModel,
} from "@gr8books/frontend/platform/types/master/plan-and-packages/MasterPlanAndPackageTypes";

export async function getMasterPlanAndPackages() {
	const response = await ApiClient.get<MasterPlanAndPackagesData>(
		"/master/plan-and-packages",
	);

	return mapMasterPlanAndPackagesResponse(
		response.data,
	) satisfies MasterPlanAndPackagesListModel;
}

export async function createMasterPlanAndPackage(
	model: MasterPlanAndPackageCreateModel,
) {
	const response = await ApiClient.post<MasterPlanAndPackageCreateResult>(
		"/master/plan-and-packages",
		mapCreateMasterPlanAndPackageDto(model.formValues),
	);

	return {
		message: response.data.message,
		plan: mapMasterPlanAndPackageRecord(response.data.plan),
	};
}
