import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { ModuleFileAttachment } from "@gr8books/frontend/shared/types/module/ModuleFileAttachmentTypes";

export type DeliveryReceiptActionMode = "add" | "edit" | "view";

export type DeliveryReceiptStatus = "Cancelled" | "Disapproved" | "Draft" | "For Approval" | "Posted";

export type DeliveryReceiptAccountingColumnId =
	| "accountCode"
	| "accountTitle"
	| "atcCode"
	| "credit"
	| "debit"
	| "partyCode"
	| "partyName"
	| "particulars"
	| "refNo"
	| "responsibilityCenter"
	| "vatType";

export type DeliveryReceiptEntryTab = "accounting" | "delivery";

export type DeliveryReceiptDetailsSection = "customer" | "delivery" | "attachment";

export type DeliveryReceiptRecord = {
	id: string;
	branchUnitId?: number;
	postedAt?: string | null;
	customerCode: string;
	customerName: string;
	deliveryDate: string;
	documentDate: string;
	formValues?: DeliveryReceiptFormValues;
	referenceNo: string;
	status: DeliveryReceiptStatus;
	totalQuantity: number;
	transactionNo: string;
};

export type DeliveryReceiptLineEntry = {
	id: string;
	itemId?: string;
	itemCode: string;
	barcode: string;
	name: string;
	description: string;
	serialNo: string;
	quantity: string;
	sourceSalesOrderEntryId?: string;
	salesOrderQuantity?: string;
	remainingQuantity?: string;
	uom: string;
	expirationDate: string;
	lotNo: string;
	color: string;
	brand: string;
	size: string;
	model: string;
	binNo: string;
	warehouse: string;
	stockQuantity: string;
	responsibilityCenter: string;
	particulars: string;
};

export type DeliveryReceiptAccountingEntry = {
	id: string;
	accountCode: string;
	accountTitle: string;
	debit: number;
	credit: number;
	partyCode: string;
	partyName: string;
	particulars: string;
	vatType: string;
	atcCode: string;
	responsibilityCenter: string;
	refNo: string;
};

export type DeliveryReceiptAttachment = ModuleFileAttachment;

export type DeliveryReceiptFormValues = {
	vceCode: string;
	vceName: string;
	billToCode: string;
	billToName: string;
	currency: string;
	exchangeRate: string;
	address: string;
	branch: string;
	contactPerson: string;
	contactNo: string;
	remarks: string;
	terms: string;
	dueDate: string;
	deliveryDate: string;
	driverName: string;
	plateNo: string;
	transactionNo: string;
	documentDate: string;
	soNo: string;
	soDate: string;
	poNo: string;
	status: string;
	projectRef: string;
	projectName: string;
	plNo: string;
	resCenter: string;
	attachments: DeliveryReceiptAttachment[];
	accountingEntries: DeliveryReceiptAccountingEntry[];
	lineEntries: DeliveryReceiptLineEntry[];
};

export type DeliveryReceiptFormHeaderProps = {
	copyFromRecords: AppCopyFromRecord[];
	mode: DeliveryReceiptActionMode;
	onCopyFrom: (recordIds: string[]) => void;
	onPreview: () => void;
	values: DeliveryReceiptFormValues;
	onSubmit: () => void;
};
