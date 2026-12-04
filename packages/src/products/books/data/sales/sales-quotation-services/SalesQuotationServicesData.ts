import {
	calculateBillingInvoiceTotals,
	createBlankBillingInvoiceLineEntry,
} from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { SalesQuotationServicesStorageKey } from "@gr8books/frontend/products/books/constants/sales/sales-quotation-services/SalesQuotationServicesConstants";
import {
	createSalesQuotationFormValues,
	createSalesQuotationId,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { ItemInitialFormValues, createItemRecord } from "@gr8books/frontend/products/books/data/item-management/items/ItemManagementData";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { BillingInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import type {
	SalesQuotationServicesFormValues,
	SalesQuotationServicesRecord,
} from "@gr8books/frontend/products/books/types/sales/sales-quotation-services/SalesQuotationServicesTypes";

/**
 * Adapts a Services Maintenance record to the line-option shape used by the shared quotation entry grid.
 * Services Maintenance has no item code or selling price, so the code stays blank and the rate is entered per line.
 */
export function mapServiceToQuotationOption(service: { id: string; serviceName: string; description?: string }): ItemRecord {
	return {
		...createItemRecord({
			...ItemInitialFormValues,
			name: service.serviceName,
			itemType: "Services",
			uom: "PC",
			taxTreatment: "VATable",
			description: service.description ?? "",
			behaviors: ["Sellable Item"],
			purchasable: false,
			trackInventory: false,
			service: true,
		}),
		id: service.id,
		sellingPrice: 0,
	};
}

export function createSalesQuotationServicesFormValues(): SalesQuotationServicesFormValues {
	return {
		...createSalesQuotationFormValues(),
		// Service Quotation keeps VAT Ex as its default (the VAT Inc default is for the SQ to CV sales flow).
		vatInclusiveMode: "VAT Ex",
		contactNo: "",
		contactPerson: "",
		referenceNo: "",
	};
}

export function createSalesQuotationServicesLineEntry(): BillingInvoiceLineEntry {
	return createBlankBillingInvoiceLineEntry();
}

export function createSalesQuotationServicesRecord(
	formValues: SalesQuotationServicesFormValues,
	lineEntries: BillingInvoiceLineEntry[],
	id = createSalesQuotationId("sqs"),
): SalesQuotationServicesRecord {
	return {
		id,
		amount: calculateBillingInvoiceTotals(lineEntries).grossAmount,
		formValues,
		lineEntries,
	};
}

export function getInitialSalesQuotationServices(): SalesQuotationServicesRecord[] {
	if (typeof window === "undefined") return [];
	try {
		const stored = window.localStorage.getItem(SalesQuotationServicesStorageKey);
		const records = stored ? (JSON.parse(stored) as SalesQuotationServicesRecord[]) : [];
		return records
			.filter((record) => Boolean(record.formValues))
			.map((record) => ({
				...record,
				formValues: {
					...record.formValues,
					contactNo: record.formValues.contactNo ?? "",
					contactPerson: record.formValues.contactPerson ?? "",
					referenceNo: record.formValues.referenceNo ?? "",
				},
			}));
	} catch {
		return [];
	}
}

export function getNextSalesQuotationServicesNumber(records: SalesQuotationServicesRecord[]): string {
	const highestNumber = records.reduce((highest, record) => {
		const match = /^SQS(?:TMP)?-(\d+)$/i.exec(String(record.formValues.transNo ?? "").trim());
		return match ? Math.max(highest, Number(match[1])) : highest;
	}, 0);

	return `SQSTMP-${String(highestNumber + 1).padStart(5, "0")}`;
}

export function writeSalesQuotationServices(records: SalesQuotationServicesRecord[]) {
	if (typeof window !== "undefined") {
		window.localStorage.setItem(SalesQuotationServicesStorageKey, JSON.stringify(records));
	}
}
