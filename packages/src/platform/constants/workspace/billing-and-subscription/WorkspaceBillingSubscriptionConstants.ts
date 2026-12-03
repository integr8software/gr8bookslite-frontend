export const WorkspaceBillingSubscriptionHref =
	"/workspace/billing-and-subscription";

export const WorkspaceBillingCardSelectionStorageKey =
	"workspace-billing-card-selection";

export const WorkspaceBillingSubscriptionPaginationStorageKey =
	"workspace-billing-subscriptions";

export const WorkspaceBillingRenewalFilterOptions = [
	"All",
	"Needs attention",
	"Scheduled",
] as const;

export const WorkspaceBillingSubscriptionTableColumns = [
	{ key: "name", label: "Company", className: "w-[20rem]" },
	{ key: "totalDue", label: "Price", className: "w-[14rem]" },
	{ key: "addOns", label: "Usage and add-ons", className: "w-[17rem]" },
	{ key: "renewalDate", label: "Renewal", className: "w-[13rem]" },
	{ key: "billingMode", label: "Payment", className: "w-[15rem]" },
	{ label: "Action", className: "w-[8rem] text-right" },
] as const;

export const WorkspaceBillingAddOnUnitTypeLabels = {
	HEAD_OFFICE: "Head office",
	BRANCH: "Branch",
	SATELLITE: "Satellite",
} as const;

export const WorkspaceBillingAddOnEmptyLabels = {
	users: "No user add-ons.",
	units: "No branch or satellite add-ons.",
	modules: "No module add-ons.",
} as const;

export const WorkspaceBillingAddOnAllEndNote = "All add-ons end with the subscription.";
