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

export type DeliveryReceiptDetailsSection = "customer" | "delivery" | "logistics";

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
	/** Sales Order this line delivers. A DR can deliver many SOs; the balance is kept per SO. */
	sourceSalesOrderId?: string;
	sourceSalesOrderNo?: string;
	sourceSalesOrderEntryId?: string;
	salesOrderQuantity?: string;
	/** Display only: qty of this SO line on other non-cancelled DRs. */
	previouslyDeliveredQuantity?: string;
	/** Display only: SO line balance before this DR row (ordered - other DRs - earlier rows). */
	currentRemainingQuantity?: string;
	/** Display only: SO line balance after this DR row (projected). */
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

export type DeliveryReceiptReversal = {
	reason: string;
	reversedAt: string;
	reversedByUserId?: number;
};

export type DeliveryReceiptFormValues = {
	vceCode: string;
	vceName: string;
	billToCode: string;
	billToName: string;
	currency: string;
	exchangeRate: string;
	address: string;
	billingAddress: string;
	branch: string;
	contactPerson: string;
	contactNo: string;
	remarks: string;
	terms: string;
	dueDate: string;
	deliveryDate: string;
	driverName: string;
	plateNo: string;
	vehicleType: string;
	/** Person who received the goods at the delivery site. */
	receivedBy: string;
	deliveryRoute: string;
	/** Signed DR / delivery photo, separate from general attachments. */
	proofOfDelivery: DeliveryReceiptAttachment[];
	/** Set by the backend when a posted DR is reversed (final; the DR is Cancelled and read-only). */
	reversal?: DeliveryReceiptReversal;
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
