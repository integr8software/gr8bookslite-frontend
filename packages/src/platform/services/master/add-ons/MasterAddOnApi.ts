import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import {
	ApiStatusByStatus,
	mapMasterAddOnDto,
	mapMasterAddOnRecord,
	mapMasterAddOnsResponse,
} from "@gr8books/frontend/platform/services/master/add-ons/MasterAddOnApiMappers";
import type {
	MasterAddOnMutationResponseDto,
	MasterAddOnsResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
	MasterAddOnFormValues,
	MasterAddOnStatus,
} from "@gr8books/frontend/platform/types/master/add-ons/MasterAddOnTypes";

export async function getMasterAddOns() {
	const response = await ApiClient.get<MasterAddOnsResponseDto>("/master/add-ons");

	return mapMasterAddOnsResponse(response.data);
}

export async function createMasterAddOn(formValues: MasterAddOnFormValues) {
	const response = await ApiClient.post<MasterAddOnMutationResponseDto>("/master/add-ons", mapMasterAddOnDto(formValues));

	return { message: response.data.message, addOn: mapMasterAddOnRecord(response.data.addOn) };
}

export async function updateMasterAddOn(model: { recordId: string; formValues: MasterAddOnFormValues; isUsageAddOn?: boolean }) {
	const response = await ApiClient.patch<MasterAddOnMutationResponseDto>(
		`/master/add-ons/${model.recordId}`,
		mapMasterAddOnDto(model.formValues, model.isUsageAddOn),
	);

	return { message: response.data.message, addOn: mapMasterAddOnRecord(response.data.addOn) };
}

export async function updateMasterAddOnStatus(model: { recordId: string; status: MasterAddOnStatus }) {
	const response = await ApiClient.patch<MasterAddOnMutationResponseDto>(`/master/add-ons/${model.recordId}/status`, {
		status: ApiStatusByStatus[model.status],
	});

	return { message: response.data.message, addOn: mapMasterAddOnRecord(response.data.addOn) };
}
