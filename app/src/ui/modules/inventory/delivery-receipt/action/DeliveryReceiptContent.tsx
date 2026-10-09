import type { DeliveryReceiptFormValues } from "@/app/src/types/modules/inventory/delivery-receipt/DeliveryReceiptTypes";
import { DeliveryReceiptCustomerFields } from "@/app/src/ui/modules/inventory/delivery-receipt/action/DeliveryReceiptCustomerFields";
import { DeliveryReceiptDeliveryFields } from "@/app/src/ui/modules/inventory/delivery-receipt/action/DeliveryReceiptDeliveryFields";
import type { DeliveryReceiptFieldUpdater } from "@/app/src/ui/modules/inventory/delivery-receipt/action/DeliveryReceiptFieldControls";
import { DeliveryReceiptFileAttachmentFields } from "@/app/src/ui/modules/inventory/delivery-receipt/action/DeliveryReceiptFileAttachmentFields";

export type DeliveryReceiptDetailsSection =
	| "customer"
	| "delivery"
	| "attachment";

type DeliveryReceiptDetailsFormProps = {
	isReadonly: boolean;
	section: DeliveryReceiptDetailsSection;
	values: DeliveryReceiptFormValues;
	onUpdateField: DeliveryReceiptFieldUpdater<DeliveryReceiptFormValues>;
};

export function DeliveryReceiptDetailsForm({
	isReadonly,
	onUpdateField,
	section,
	values,
}: DeliveryReceiptDetailsFormProps) {
	return (
		<div className="min-w-0 p-1">
			{section === "customer" ? (
				<DeliveryReceiptCustomerFields
					isReadonly={isReadonly}
					values={values}
					onUpdateField={onUpdateField}
				/>
			) : null}
			{section === "delivery" ? (
				<DeliveryReceiptDeliveryFields
					isReadonly={isReadonly}
					values={values}
					onUpdateField={onUpdateField}
				/>
			) : null}
			{section === "attachment" ? (
				<DeliveryReceiptFileAttachmentFields
					attachments={values.attachments ?? []}
					isReadonly={isReadonly}
					onAttachmentsChange={(attachments) =>
						onUpdateField("attachments", attachments)
					}
				/>
			) : null}
		</div>
	);
}
