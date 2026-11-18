import type { MasterAddOnResponseDtoUsageMetric } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type MasterAddOnStatus = "Active" | "Inactive";

export type MasterAddOnPricing = {
	monthlyPrice: number;
	yearlyPrice: number;
};

export type MasterAddOnModule = {
	code: string;
	name: string;
	system: string;
};

export type MasterUsageMetric = NonNullable<MasterAddOnResponseDtoUsageMetric>;

export type MasterAddOnRecord = {
	id: string;
	/** Set for the built-in Branch/Satellite/User add-ons that price extra units (prorated per company cycle). */
	usageMetric: MasterUsageMetric | null;
	code: string;
	name: string;
	description: string;
	status: MasterAddOnStatus;
	moduleCodes: string[];
	modules: MasterAddOnModule[];
	pricing: MasterAddOnPricing;
	subscribedCompanyCount: number;
	createdAt: string;
	updatedAt: string;
};

export type MasterAddOnsListModel = {
	addOns: MasterAddOnRecord[];
	usageAddOns: MasterAddOnRecord[];
};

export type MasterAddOnFormValues = {
	id?: string;
	code?: string;
	name: string;
	description: string;
	status: MasterAddOnStatus;
	moduleCodes: string[];
	monthlyPrice: number;
	yearlyPrice: number;
};

export type MasterAddOnFormErrors = Partial<
	Record<keyof MasterAddOnFormValues, string>
>;

export type MasterAddOnTableColumnKey =
	| "name"
	| "status"
	| "pricing"
	| "modules";
