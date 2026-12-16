"use client";

import type { InventoryCountValues } from "@gr8books/frontend/products/books/types/inventory/inventory-count/InventoryCountTypes";
import { createInventoryCountReportValues } from "@gr8books/frontend/products/books/data/inventory/inventory-count/InventoryCountCustomizedReportData";
import { InventoryCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryCustomizedReportPreview";

type InventoryCountReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: InventoryCountValues;
};

/** Inventory Count Print Preview, rendered from the INC Customized Reports layout. */
export function InventoryCountReportPreview({ isOpen, onClose, values }: InventoryCountReportPreviewProps) {
	return (
		<InventoryCustomizedReportPreview
			isOpen={isOpen}
			onClose={onClose}
			values={createInventoryCountReportValues(values)}
			moduleCode="INC"
			reportId="inventory-inventory-count"
			label="Inventory Count"
		/>
	);
}
