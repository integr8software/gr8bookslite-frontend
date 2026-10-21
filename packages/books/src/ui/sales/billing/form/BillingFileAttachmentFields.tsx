import type { BillingAttachment } from "@gr8books/books/types/sales/billing/BillingTypes";
import { ModuleFileAttachmentFields } from "@gr8books/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";

type BillingFileAttachmentFieldsProps = {
	attachments: BillingAttachment[];
	isReadonly: boolean;
	onAttachmentsChange: (attachments: BillingAttachment[]) => void;
};

export function BillingFileAttachmentFields({
	attachments,
	isReadonly,
	onAttachmentsChange,
}: BillingFileAttachmentFieldsProps) {
	return (
		<ModuleFileAttachmentFields
			attachments={attachments}
			inputId="billing-file-attachments"
			inputName="billingAttachments"
			isReadonly={isReadonly}
			title="Attach billing files"
			onAttachmentsChange={onAttachmentsChange}
		/>
	);
}
