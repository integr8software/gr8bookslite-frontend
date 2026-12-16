"use client";

import type { GoodsIssueFormValues } from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";
import type { InventoryReportTableColumn } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryReportLayout";
import { createGoodsIssueReportValues } from "@gr8books/frontend/products/books/data/inventory/goods-issue/GoodsIssueCustomizedReportData";
import { InventoryCustomizedReportPreview } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryCustomizedReportPreview";

type GoodsIssueReportPreviewProps = {
	isOpen: boolean;
	onClose: () => void;
	values: GoodsIssueFormValues;
};

/** Goods Issue Print Preview, rendered from the GI Customized Reports layout. */
export function GoodsIssueReportPreview({ isOpen, onClose, values }: GoodsIssueReportPreviewProps) {
	return (
		<InventoryCustomizedReportPreview
			isOpen={isOpen}
			onClose={onClose}
			values={createGoodsIssueReportValues(values)}
			moduleCode="GI"
			reportId="inventory-goods-issue"
			label="Goods Issue"
		/>
	);
}

/** Columns of the legacy pdfMake Goods Issue (`GoodsIssuePdf.ts`). */
export const GoodsIssueReportColumns = [
	{ key: "itemCode", label: "Item Code", widthClassName: "w-[18%]" },
	{ key: "itemName", label: "ItemName", widthClassName: "w-[55%]" },
	{ key: "uom", label: "UOM", align: "center", widthClassName: "w-[12%]" },
	{ key: "quantity", label: "Issued QTY", align: "right", widthClassName: "w-[15%]" },
] satisfies InventoryReportTableColumn[];
