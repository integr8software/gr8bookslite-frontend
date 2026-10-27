import type { BillingStatementAttachment } from "@gr8books/frontend/products/books/types/sales/billing-statement/BillingStatementTypes";
import { ModuleFileAttachmentFields } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";

type BillingStatementFileAttachmentFieldsProps = {
	attachments: BillingStatementAttachment[];
	isReadonly: boolean;
	onAttachmentsChange: (attachments: BillingStatementAttachment[]) => void;
};

export function BillingStatementFileAttachmentFields({
	attachments,
	isReadonly,
	onAttachmentsChange,
}: BillingStatementFileAttachmentFieldsProps) {
	return (
		<ModuleFileAttachmentFields
			attachments={attachments}
			inputId="billing-statement-file-attachments"
			inputName="billingStatementAttachments"
			isReadonly={isReadonly}
			title="Attach billing statement files"
			onAttachmentsChange={onAttachmentsChange}
		/>
	);
}
