import type {
	DeliveryReceiptDetailsSection,
	DeliveryReceiptFormValues,
} from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { DeliveryReceiptCustomerFields } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptCustomerFields";
import {
	DeliveryReceiptDeliveryInfoFields,
	DeliveryReceiptLogisticsFields,
} from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptDeliveryFields";
import type { DeliveryReceiptFieldUpdater } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptFieldControls";

type DeliveryReceiptDetailsFormProps = {
	isReadonly: boolean;
	section: DeliveryReceiptDetailsSection;
	values: DeliveryReceiptFormValues;
	partyOptions?: AppAdvancedDropdownOption[];
	projectOptions?: AppAdvancedDropdownOption[];
	termOptions?: AppAdvancedDropdownOption[];
	vehicleTypeOptions?: AppAdvancedDropdownOption[];
	canCreateVehicleType?: boolean;
	responsibilityCenterOptions?: AppAdvancedDropdownOption[];
	isTransactionNumberReadonly?: boolean;
	onSelectParty?: (partyCode: string) => void;
	onSelectProject?: (projectName: string) => void;
	onUpdateField: DeliveryReceiptFieldUpdater<DeliveryReceiptFormValues>;
};

/** Header cards of the DR form: 1 Customer & Billing, 2 Delivery Information, 3 Vehicle & Logistics. */
export function DeliveryReceiptDetailsForm({
	isReadonly,
	onUpdateField,
	section,
	values,
	partyOptions = [],
	projectOptions = [],
	termOptions = [],
	vehicleTypeOptions = [],
	canCreateVehicleType = false,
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
				<DeliveryReceiptDeliveryInfoFields
					isReadonly={isReadonly}
					isTransactionNumberReadonly={isTransactionNumberReadonly}
					values={values}
					termOptions={termOptions}
					onUpdateField={onUpdateField}
				/>
			) : null}
			{section === "logistics" ? (
				<DeliveryReceiptLogisticsFields
					isReadonly={isReadonly}
					values={values}
					vehicleTypeOptions={vehicleTypeOptions}
					canCreateVehicleType={canCreateVehicleType}
					responsibilityCenterOptions={responsibilityCenterOptions}
					onUpdateField={onUpdateField}
				/>
			) : null}
		</div>
	);
}
