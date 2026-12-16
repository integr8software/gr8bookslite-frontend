"use client";

import type { MaterialRequestFormValues } from "@gr8books/frontend/products/books/types/inventory/material-request/MaterialRequestTypes";
import { createMaterialRequestReportValues } from "@gr8books/frontend/products/books/data/inventory/material-request/MaterialRequestCustomizedReportData";
import { InventoryCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryCustomizedReportPreview";

type MaterialRequestReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: MaterialRequestFormValues;
};

/** Material Request Print Preview, rendered from the MR Customized Reports layout. */
export function MaterialRequestReportPreview({ isOpen, onClose, values }: MaterialRequestReportPreviewProps) {
	return (
		<InventoryCustomizedReportPreview
			isOpen={isOpen}
			onClose={onClose}
			values={createMaterialRequestReportValues(values)}
			moduleCode="MR"
			reportId="inventory-material-request"
			label="Material Request"
			className="material-request-report-preview-drawer"
		/>
	);
}
