import type { GoodsIssueFormValues } from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";
import {
	formatInventoryReportCode,
	formatInventoryReportDate,
	formatInventoryReportNumber,
} from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryReportLayout";
import { openInventoryReportPdf } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryReportPdf";
import { GoodsIssueReportColumns } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/reports/GoodsIssueReportPreview";

export function openGoodsIssuePdf(values: GoodsIssueFormValues) {
	openInventoryReportPdf({
		title: "Goods Issue",
		afterTitle: [`Date: ${formatInventoryReportDate(values.documentDate)}`],
		codeLabel: "GI NO.",
		codeValue: formatInventoryReportCode(values.transactionNo, "000000"),
		infoRows: [
			{ label: "Source", value: values.sourceWarehouse },
			{ label: "Issue To", value: values.projectRef || values.vceCode },
			{ label: "Name", value: values.vceName },
			{ label: "Remarks", value: values.remarks },
		],
		tableColumns: GoodsIssueReportColumns,
		tableRows: values.lineEntries
			.filter((entry) => entry.itemCode || entry.itemName)
			.map((entry) => ({
				itemCode: entry.itemCode,
				itemName: entry.itemName,
				uom: entry.uom,
				quantity: formatInventoryReportNumber(entry.issueQuantity),
			})),
	});
}
