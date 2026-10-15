import type { BillingAttachment } from "@/app/src/products/accounting/types/sales/billing/BillingTypes";
import { ModuleFileAttachmentFields } from "@/app/src/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";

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
