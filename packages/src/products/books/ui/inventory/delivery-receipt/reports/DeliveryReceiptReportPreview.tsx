"use client";

import type { DeliveryReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { InventoryReportTableColumn } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryReportLayout";
import { createDeliveryReceiptReportValues } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptCustomizedReportData";
import { InventoryCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryCustomizedReportPreview";

type DeliveryReceiptReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: DeliveryReceiptFormValues;
};

/** Delivery Receipt Print Preview, rendered from the DR Customized Reports layout. */
export function DeliveryReceiptReportPreview({ isOpen, onClose, values }: DeliveryReceiptReportPreviewProps) {
	return (
		<InventoryCustomizedReportPreview
			isOpen={isOpen}
			onClose={onClose}
			values={createDeliveryReceiptReportValues(values)}
			moduleCode="DR"
			reportId="inventory-delivery-receipt"
			label="Delivery Receipt"
			className="delivery-receipt-report-preview-drawer"
		/>
	);
}

/** Columns of the legacy pdfMake Delivery Receipt (`DeliveryReceiptPdf.ts`), still used by the Approval Management preview. */
export const DeliveryReceiptReportColumns = [
	{ key: "itemName", label: "ItemName", widthClassName: "w-[50%]" },
	{ key: "uom", label: "UOM", align: "center", widthClassName: "w-[14%]" },
	{ key: "quantity", label: "Qty", align: "right", widthClassName: "w-[14%]" },
	{ key: "warehouse", label: "Warehouse", widthClassName: "w-[22%]" },
] satisfies InventoryReportTableColumn[];
