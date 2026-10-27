import type { InventoryCountValues } from "@gr8books/frontend/products/books/types/inventory/inventory-count/InventoryCountTypes";

export function validateInventoryCount(values: InventoryCountValues) {
	if (!values.warehouse.trim()) {
		return "Select a warehouse.";
	}

	if (!values.countNo.trim()) {
		return "Enter an inventory count number.";
	}

	if (!values.countDate.trim()) {
		return "Enter an inventory count date.";
	}

	return "";
}
