import type { MaterialRequestStatus } from "@/app/src/products/accounting/types/inventory/material-request/MaterialRequestTypes";
import type { ModuleTableFilterOption } from "@/app/src/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const MaterialRequestHref = "/accounting/inventory/material-request";

export const MaterialRequestStorageKey = "gr8books.materialRequests";

export const MaterialRequestTablePaginationStorageKey =
	"inventory.material-request";

export const MaterialRequestApprovalStatusOptions: MaterialRequestStatus[] = [
	"Draft",
	"Pending",
	"Approved",
	"Disapproved",
	"Cancelled",
];

export const MaterialRequestDirectStatusOptions: MaterialRequestStatus[] = [
	"Draft",
	"Active",
	"Cancelled",
];

export const MaterialRequestStatusOptions: MaterialRequestStatus[] = [
	"Active",
	"Draft",
	"Pending",
	"Approved",
	"Disapproved",
	"Cancelled",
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
	return status === "Draft" || status === "Active";
}

export function canApproveMaterialRequestStatus(status: MaterialRequestStatus) {
	return status === "Active" || status === "Pending" || status === "Approved";
}

export function canDisapproveMaterialRequestStatus(status: MaterialRequestStatus) {
	return status === "Active" || status === "Pending" || status === "Disapproved";
}

export function canCancelMaterialRequestStatus(status: MaterialRequestStatus) {
	return (
		status === "Draft" ||
		status === "Active" ||
		status === "Pending" ||
		status === "Cancelled"
	);
}
