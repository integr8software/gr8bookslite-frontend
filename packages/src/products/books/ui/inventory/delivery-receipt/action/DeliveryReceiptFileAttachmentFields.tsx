import type { DeliveryReceiptAttachment } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

type DeliveryReceiptFileAttachmentFieldsProps = {
	attachments: DeliveryReceiptAttachment[];
	isReadonly: boolean;
	onAttachmentsChange: (attachments: DeliveryReceiptAttachment[]) => void;
	/** Overrides for a second upload on the same page (e.g. Proof of Delivery). */
	inputId?: string;
	inputName?: string;
	uploadTitle?: string;
};

export function DeliveryReceiptFileAttachmentFields({
	attachments,
	isReadonly,
	onAttachmentsChange,
	inputId = "delivery-receipt-file-attachments",
	inputName = "deliveryReceiptAttachments",
	uploadTitle = "Attach Delivery Receipt Files",
}: DeliveryReceiptFileAttachmentFieldsProps) {
	return (
		<TransactionFileAttachmentFields
			attachments={attachments}
			inputId={inputId}
			inputName={inputName}
			isReadonly={isReadonly}
			compact
			preserveDataUrl
			uploadTitle={uploadTitle}
			onAttachmentsChange={onAttachmentsChange}
		/>
	);
}
