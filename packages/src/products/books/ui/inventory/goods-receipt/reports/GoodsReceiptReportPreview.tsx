"use client";

import type { GoodsReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/goods-receipt/GoodsReceiptTypes";
import type { InventoryReportTableColumn } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryReportLayout";
import { createGoodsReceiptReportValues } from "@gr8books/frontend/products/books/data/inventory/goods-receipt/GoodsReceiptCustomizedReportData";
import { InventoryCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryCustomizedReportPreview";

type GoodsReceiptReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: GoodsReceiptFormValues;
};

/** Goods Receipt Print Preview, rendered from the GR Customized Reports layout. */
export function GoodsReceiptReportPreview({ isOpen, onClose, values }: GoodsReceiptReportPreviewProps) {
	return (
		<InventoryCustomizedReportPreview
			isOpen={isOpen}
			onClose={onClose}
			values={createGoodsReceiptReportValues(values)}
			moduleCode="GR"
			reportId="inventory-goods-receipt"
			label="Goods Receipt"
		/>
	);
}

/** Columns of the legacy pdfMake Goods Receipt (`GoodsReceiptPdf.ts`). */
export const GoodsReceiptReportColumns = [
	{ key: "itemCode", label: "Item Code", widthClassName: "w-[18%]" },
	{ key: "itemName", label: "ItemName", widthClassName: "w-[55%]" },
	{ key: "uom", label: "UOM", align: "center", widthClassName: "w-[12%]" },
	{ key: "quantity", label: "Issued QTY", align: "right", widthClassName: "w-[15%]" },
] satisfies InventoryReportTableColumn[];
