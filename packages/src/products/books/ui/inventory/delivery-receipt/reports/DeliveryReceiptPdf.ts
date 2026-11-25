import type { DeliveryReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import {
	formatInventoryReportCode,
	formatInventoryReportDate,
	formatInventoryReportNumber,
} from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryReportLayout";
import { createInventoryReportPdfBlob, openInventoryReportPdf } from "@gr8books/frontend/products/books/ui/inventory/shared/report/InventoryReportPdf";
import { DeliveryReceiptReportColumns } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/reports/DeliveryReceiptReportPreview";

export function openDeliveryReceiptPdf(values: DeliveryReceiptFormValues) {
	openInventoryReportPdf(createDeliveryReceiptPdfInput(values));
}

export function createDeliveryReceiptPdfBlob(values: DeliveryReceiptFormValues): Promise<Blob> {
	return createInventoryReportPdfBlob(createDeliveryReceiptPdfInput(values));
}

function createDeliveryReceiptPdfInput(values: DeliveryReceiptFormValues) {
	return {
		title: "Delivery Receipt",
		afterTitle: [
			`Delivery Receipt Date: ${formatInventoryReportDate(values.documentDate)}`,
			`Delivery Date: ${formatInventoryReportDate(values.deliveryDate)}`,
		],
		codeLabel: "DR NO.",
		codeValue: formatInventoryReportCode(values.transactionNo, "000000"),
		infoRows: [
			{ label: "Customer", value: values.vceName },
			{ label: "Billing Address", value: values.billingAddress },
			{ label: "Ship-to Address", value: values.address },
			{ label: "Driver", value: values.driverName },
			{ label: "Vehicle Type", value: values.vehicleType },
			{ label: "Delivery Route", value: values.deliveryRoute },
			{ label: "Received By", value: values.receivedBy },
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
	};
}
