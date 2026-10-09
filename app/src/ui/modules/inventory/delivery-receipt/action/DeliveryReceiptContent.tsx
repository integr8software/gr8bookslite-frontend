import type { DeliveryReceiptFormValues } from "@/app/src/types/modules/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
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
	partyOptions?: AppAdvancedDropdownOption[];
	projectOptions?: AppAdvancedDropdownOption[];
	warehouseOptions?: AppAdvancedDropdownOption[];
	termOptions?: AppAdvancedDropdownOption[];
	responsibilityCenterOptions?: AppAdvancedDropdownOption[];
	isTransactionNumberReadonly?: boolean;
	onSelectParty?: (partyCode: string) => void;
	onSelectProject?: (projectName: string) => void;
	onUpdateField: DeliveryReceiptFieldUpdater<DeliveryReceiptFormValues>;
};

export function DeliveryReceiptDetailsForm({
	isReadonly,
	onUpdateField,
	section,
	values,
	partyOptions = [],
	projectOptions = [],
	warehouseOptions = [],
	termOptions = [],
	responsibilityCenterOptions = [],
	isTransactionNumberReadonly = false,
	onSelectParty = () => undefined,
	onSelectProject = () => undefined,
}: DeliveryReceiptDetailsFormProps) {
	return (
		<div className="min-w-0 p-1">
			{section === "customer" ? (
				<DeliveryReceiptCustomerFields
					isReadonly={isReadonly}
					partyOptions={partyOptions}
					projectOptions={projectOptions}
					values={values}
					onSelectParty={onSelectParty}
					onSelectProject={onSelectProject}
					onUpdateField={onUpdateField}
				/>
			) : null}
			{section === "delivery" ? (
				<DeliveryReceiptDeliveryFields
					isReadonly={isReadonly}
					isTransactionNumberReadonly={isTransactionNumberReadonly}
					values={values}
					warehouseOptions={warehouseOptions}
					termOptions={termOptions}
					responsibilityCenterOptions={responsibilityCenterOptions}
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
