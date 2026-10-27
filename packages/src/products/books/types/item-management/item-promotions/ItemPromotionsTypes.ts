import type { ItemStatus } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";

export type ItemPromotionType =
	| "Buy 1 Take 1"
	| "Bundle Discount"
	| "Fixed Discount"
	| "Percentage Discount";

export type ItemPromotionRecord = {
	id: string;
	code: string;
	name: string;
	type: ItemPromotionType;
	itemId: string;
	bundleId: string;
	discountId: string;
	freeItemId: string;
	value: number;
	startDate: string;
	endDate: string;
	minimumQuantity: number;
	status: ItemStatus;
	createdBy?: string;
	createdAt?: string;
	updatedBy?: string;
	updatedAt?: string;
};

export type ItemPromotionListRecord = ItemPromotionRecord & {
	discountMaintenanceRule: string;
	item: string;
	validity: string;
	valueLabel: string;
};

export type ItemPromotionFormValues = Omit<
	ItemPromotionRecord,
	"id" | "createdBy" | "createdAt" | "updatedBy" | "updatedAt"
>;

export type ItemPromotionMode = "add" | "edit" | "view";

export type ItemPromotionTableColumnKey =
	| "code"
	| "name"
	| "type"
	| "item"
	| "valueLabel"
	| "discountMaintenanceRule"
	| "validity"
	| "status"
	| "createdBy"
	| "createdAt"
	| "updatedBy"
	| "updatedAt";
