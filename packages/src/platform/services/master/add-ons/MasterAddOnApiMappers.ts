import type {
	MasterAddOnResponseDto,
	MasterAddOnResponseDtoStatus,
	MasterAddOnsResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
	MasterAddOnFormValues,
	MasterAddOnRecord,
	MasterAddOnsListModel,
	MasterAddOnStatus,
} from "@gr8books/frontend/platform/types/master/add-ons/MasterAddOnTypes";

export function mapMasterAddOnRecord(addOn: MasterAddOnResponseDto): MasterAddOnRecord {
	return {
		id: String(addOn.id),
		code: addOn.code,
		name: addOn.name,
		description: addOn.description,
		status: addOn.status === "ACTIVE" ? "Active" : "Inactive",
		usageMetric: addOn.usageMetric,
		moduleCodes: addOn.modules.map((module) => module.code),
		modules: addOn.modules,
		pricing: {
			monthlyPrice: centsToAmount(addOn.monthlyPriceInCents),
			yearlyPrice: centsToAmount(addOn.yearlyPriceInCents),
		},
		subscribedCompanyCount: addOn.subscribedCompanyCount,
		createdAt: addOn.createdAt,
		updatedAt: addOn.updatedAt,
	};
}

export function mapMasterAddOnsResponse(response: MasterAddOnsResponseDto): MasterAddOnsListModel {
	return {
		addOns: response.addOns.map(mapMasterAddOnRecord),
		usageAddOns: response.usageAddOns.map(mapMasterAddOnRecord),
	};
}

/** Usage add-ons (Branch/Satellite/User) have no modules, so `moduleCodes` is left out for them. */
export function mapMasterAddOnDto(values: MasterAddOnFormValues, isUsageAddOn = false) {
	return {
		...(values.code?.trim() ? { code: values.code.trim() } : {}),
		name: values.name.trim(),
		description: values.description.trim() || null,
		status: ApiStatusByStatus[values.status],
		monthlyPriceInCents: amountToCents(values.monthlyPrice),
		yearlyPriceInCents: amountToCents(values.yearlyPrice),
		...(isUsageAddOn ? {} : { moduleCodes: values.moduleCodes }),
	};
}

export const ApiStatusByStatus = {
	Active: "ACTIVE",
	Inactive: "INACTIVE",
} as const satisfies Record<MasterAddOnStatus, MasterAddOnResponseDtoStatus>;

function centsToAmount(value: number) {
	return value / 100;
}

function amountToCents(value: number) {
	return Math.round(value * 100);
}
