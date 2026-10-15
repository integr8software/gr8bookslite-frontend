import type { PurchaseOrderStatus } from "@/app/src/products/accounting/types/purchasing/purchase-order/PurchaseOrderTypes";

export const PurchaseOrderHref = "/accounting/purchasing/purchase-order";

export const PurchaseOrderStorageKey = "gr8books.purchaseOrders";

export const PurchaseOrderTablePaginationStorageKey =
	"purchasing.purchase-order";

export const PurchaseOrderTypeOptions = ["Goods", "Services", "Mixed", "Assets"] as const;

export const PurchaseOrderCurrencyOptions = ["PHP", "USD", "JPY", "EUR"] as const;

export const PurchaseOrderUomOptions = ["PC", "BOX", "LOT", "SET", "KG"] as const;

export const PurchaseOrderBooleanOptions = ["False", "True"] as const;

export const PurchaseOrderStatuses = {
  Cancelled: "Cancelled",
} as const satisfies Record<string, PurchaseOrderStatus>;

export const PurchaseOrderTermsOptions = [
	"",
	"COD",
	"Net 15",
	"Net 30",
	"Net 60",
] as const;

export const PurchaseOrderStatusOptions: PurchaseOrderStatus[] = [
	"Draft",
	"For Approval",
	"Posted",
	"Disapproved",
	PurchaseOrderStatuses.Cancelled,
];

export const PurchaseOrderFormPageCopy = {
	add: {
		title: "Add Purchase Order",
		description:
			"Complete supplier, amounts, references, and order entries before saving.",
	},
	edit: {
		title: "Edit Purchase Order",
		description:
			"Update supplier, amount, reference, and order entry details.",
	},
	view: {
		title: "View Purchase Order",
		description:
			"Review purchase order details, references, and ordered item lines.",
	},
} as const;
