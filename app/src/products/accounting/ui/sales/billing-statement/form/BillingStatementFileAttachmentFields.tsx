import type { BillingStatementAttachment } from "@/app/src/products/accounting/types/sales/billing-statement/BillingStatementTypes";
import { ModuleFileAttachmentFields } from "@/app/src/shared/ui/modules/screen-elements/ModuleFileAttachmentFields";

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
