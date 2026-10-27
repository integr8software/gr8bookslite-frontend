import type { MaterialRequestStatus } from "@gr8books/frontend/products/books/types/inventory/material-request/MaterialRequestTypes";
import type { ModuleTableFilterOption } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const MaterialRequestHref = "/books/inventory/material-request";

export const MaterialRequestStorageKey = "gr8books.materialRequests";

export const MaterialRequestTablePaginationStorageKey =
	"inventory.material-request";

export const MaterialRequestStatuses = {
	Active: "Active",
	Approved: "Approved",
	Cancelled: "Cancelled",
	Disapproved: "Disapproved",
	Draft: "Draft",
	Pending: "Pending",
} as const satisfies Record<string, MaterialRequestStatus>;

export const MaterialRequestApprovalStatusOptions: MaterialRequestStatus[] = [
	MaterialRequestStatuses.Draft,
	MaterialRequestStatuses.Pending,
	MaterialRequestStatuses.Approved,
	MaterialRequestStatuses.Disapproved,
	MaterialRequestStatuses.Cancelled,
];

export const MaterialRequestDirectStatusOptions: MaterialRequestStatus[] = [
	MaterialRequestStatuses.Draft,
	MaterialRequestStatuses.Active,
	MaterialRequestStatuses.Cancelled,
];

export const MaterialRequestStatusOptions: MaterialRequestStatus[] = [
	MaterialRequestStatuses.Active,
	MaterialRequestStatuses.Draft,
	MaterialRequestStatuses.Pending,
	MaterialRequestStatuses.Approved,
	MaterialRequestStatuses.Disapproved,
	MaterialRequestStatuses.Cancelled,
	"Closed",
];

export const MaterialRequestWarehouseOptions = [
	"Main Warehouse",
	"Central Warehouse",
	"Site Warehouse 1",
	"Site Warehouse 2",
	"Site Warehouse 3",
	"Site Warehouse 4",
] as const;

export const MaterialRequestUomOptions = [
	"Bag",
	"Box",
	"Bundle",
	"Can",
	"Kg",
	"Pc",
	"Roll",
] as const;

export const MaterialRequestStatusFilterOptions: ModuleTableFilterOption[] = [
	{ label: "All Statuses", value: "all" },
	...MaterialRequestStatusOptions.map((status) => ({
		label: status,
		value: status,
	})),
];

export const MaterialRequestWarehouseFilterOptions: ModuleTableFilterOption[] = [
	{ label: "All Warehouses", value: "all" },
	...MaterialRequestWarehouseOptions.map((warehouse) => ({
		label: warehouse,
		value: warehouse,
	})),
];

export const MaterialRequestActionPageCopy = {
	add: {
		title: "New Material Request",
		description:
			"Request materials from one warehouse for transfer, picking, and issue processing.",
	},
	edit: {
		title: "Edit Material Request",
		description:
			"Update warehouse, requester, purpose, status, and requested item details.",
	},
	view: {
		title: "Material Request",
		description:
			"Review warehouse transfer request details and requested material lines.",
	},
} as const;

export function canEditMaterialRequestStatus(status: MaterialRequestStatus) {
	return status === MaterialRequestStatuses.Draft || status === MaterialRequestStatuses.Active;
}

export function canApproveMaterialRequestStatus(status: MaterialRequestStatus) {
	return status === MaterialRequestStatuses.Active || status === MaterialRequestStatuses.Pending || status === MaterialRequestStatuses.Approved;
}

export function canDisapproveMaterialRequestStatus(status: MaterialRequestStatus) {
	return status === MaterialRequestStatuses.Active || status === MaterialRequestStatuses.Pending || status === MaterialRequestStatuses.Disapproved;
}

export function canCancelMaterialRequestStatus(status: MaterialRequestStatus) {
	return (
		status === MaterialRequestStatuses.Draft ||
		status === MaterialRequestStatuses.Active ||
		status === MaterialRequestStatuses.Pending ||
		status === MaterialRequestStatuses.Cancelled
	);
}
