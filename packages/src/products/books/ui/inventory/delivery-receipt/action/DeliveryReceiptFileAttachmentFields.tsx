import {
	TransactionAttachmentMaxFileSizeBytes,
	TransactionAttachmentMaxTotalSizeBytes,
} from "@gr8books/frontend/products/books/constants/transaction-setup/TransactionAttachmentConstants";
import type { DeliveryReceiptAttachment } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";

type DeliveryReceiptFileAttachmentFieldsProps = {
	attachments: DeliveryReceiptAttachment[];
	/** Files in the receipt's other upload section; both sections share one total size limit. */
	otherAttachments: DeliveryReceiptAttachment[];
	isReadonly: boolean;
	onAttachmentsChange: (attachments: DeliveryReceiptAttachment[]) => void;
	/** Overrides for a second upload on the same page (e.g. Proof of Delivery). */
	inputId?: string;
	inputName?: string;
	uploadTitle?: string;
};

export function DeliveryReceiptFileAttachmentFields({
	attachments,
	otherAttachments,
	isReadonly,
	onAttachmentsChange,
	inputId = "delivery-receipt-file-attachments",
	inputName = "deliveryReceiptAttachments",
	uploadTitle = "Attach Delivery Receipt Files",
}: DeliveryReceiptFileAttachmentFieldsProps) {
	const otherAttachmentsSize = otherAttachments.reduce((total, attachment) => total + (attachment.size ?? 0), 0);

	return (
		<TransactionFileAttachmentFields
			attachments={attachments}
			inputId={inputId}
			inputName={inputName}
			isReadonly={isReadonly}
			compact
			preserveDataUrl
			maxFileSizeBytes={TransactionAttachmentMaxFileSizeBytes}
			maxTotalFileSizeBytes={Math.max(TransactionAttachmentMaxTotalSizeBytes - otherAttachmentsSize, 0)}
			uploadTitle={uploadTitle}
			onAttachmentsChange={onAttachmentsChange}
		/>
	);
}
