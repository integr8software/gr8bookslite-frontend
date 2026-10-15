import type { DeliveryReceiptAttachment } from "@/app/src/products/accounting/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { TransactionFileAttachmentFields } from "@/app/src/products/accounting/ui/transactions/forms/TransactionFileAttachmentFields";

type DeliveryReceiptFileAttachmentFieldsProps = {
	attachments: DeliveryReceiptAttachment[];
	isReadonly: boolean;
	onAttachmentsChange: (attachments: DeliveryReceiptAttachment[]) => void;
};

export function DeliveryReceiptFileAttachmentFields({
	attachments,
	isReadonly,
	onAttachmentsChange,
}: DeliveryReceiptFileAttachmentFieldsProps) {
	return (
		<TransactionFileAttachmentFields
			attachments={attachments}
			inputId="delivery-receipt-file-attachments"
			inputName="deliveryReceiptAttachments"
			isReadonly={isReadonly}
			compact
			preserveDataUrl
			uploadTitle="Attach Delivery Receipt Files"
			onAttachmentsChange={onAttachmentsChange}
		/>
	);
}
