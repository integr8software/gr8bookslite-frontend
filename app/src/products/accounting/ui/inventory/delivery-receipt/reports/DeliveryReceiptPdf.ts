import type { DeliveryReceiptFormValues } from "@/app/src/products/accounting/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import {
	formatInventoryReportCode,
	formatInventoryReportDate,
	formatInventoryReportNumber,
} from "@/app/src/products/accounting/ui/inventory/shared/report/InventoryReportLayout";
import { openInventoryReportPdf } from "@/app/src/products/accounting/ui/inventory/shared/report/InventoryReportPdf";
import { DeliveryReceiptReportColumns } from "@/app/src/products/accounting/ui/inventory/delivery-receipt/reports/DeliveryReceiptReportPreview";

export function openDeliveryReceiptPdf(values: DeliveryReceiptFormValues) {
	openInventoryReportPdf({
		title: "Delivery Receipt",
		afterTitle: [
			`Delivery Receipt Date: ${formatInventoryReportDate(values.documentDate)}`,
			`Delivery Date: ${formatInventoryReportDate(values.deliveryDate)}`,
		],
		codeLabel: "DR NO.",
		codeValue: formatInventoryReportCode(values.transactionNo, "000000"),
		infoRows: [
			{ label: "Customer", value: values.vceName },
			{ label: "Address", value: values.address },
			{ label: "Driver", value: values.driverName },
			{ label: "FOR", value: values.remarks },
		],
		tableColumns: DeliveryReceiptReportColumns,
		tableRows: values.lineEntries
			.filter((entry) => entry.itemCode || entry.name || entry.description)
			.map((entry) => ({
				itemName: entry.name || entry.description || entry.itemCode,
				uom: entry.uom,
				quantity: formatInventoryReportNumber(entry.quantity),
				warehouse: entry.warehouse,
			})),
	});
}
