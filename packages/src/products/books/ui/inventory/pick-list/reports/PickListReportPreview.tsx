"use client";

import type { PickListFormValues } from "@gr8books/frontend/products/books/types/inventory/pick-list/PickListTypes";
import { formatInventoryReportNumber, type InventoryReportTableColumn } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryReportLayout";
import { createPickListReportValues } from "@gr8books/frontend/products/books/data/inventory/pick-list/PickListCustomizedReportData";
import { InventoryCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryCustomizedReportPreview";

type PickListReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: PickListFormValues;
};

/** Pick List Print Preview, rendered from the PL Customized Reports layout. */
export function PickListReportPreview({ isOpen, onClose, values }: PickListReportPreviewProps) {
	return (
		<InventoryCustomizedReportPreview
			isOpen={isOpen}
			onClose={onClose}
			values={createPickListReportValues(values)}
			moduleCode="PL"
			reportId="inventory-pick-list"
			label="Pick List"
		/>
	);
}

/** Columns of the legacy pdfMake Pick List (`PickListPdf.ts`). */
export const PickListReportColumns = [
	{ key: "soNo", label: "SO No" },
	{ key: "itemCode", label: "Item Code" },
	{ key: "barcode", label: "Barcode" },
	{ key: "itemName", label: "Item Name" },
	{ key: "soQuantity", label: "SO Qty", align: "right" },
	{ key: "plQuantity", label: "PL Qty", align: "right" },
	{ key: "uom", label: "UOM" },
	{ key: "expirationDate", label: "Expiration Date" },
	{ key: "lotNo", label: "Lot No" },
] satisfies InventoryReportTableColumn[];

export function formatPickListReportNumber(value: string) {
	return formatInventoryReportNumber(value);
}
