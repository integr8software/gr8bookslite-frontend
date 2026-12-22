import { useState } from "react";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { VehicleTypesDrawer } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/vehicle-types/VehicleTypesDrawer";
import { DeliveryReceiptStatusOptions } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import type { DeliveryReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import {
	DateField,
	FieldClassName,
	FieldShell,
	TextField,
	type DeliveryReceiptFieldUpdater,
} from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptFieldControls";
import { DeliveryReceiptFileAttachmentFields } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptFileAttachmentFields";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

// Single-column label/value stack, matching the reference DR layout (three cards side by side on xl).
const FieldsClassName =
	"transaction-compact-fields transaction-square-compact-fields delivery-receipt-form-fields grid min-w-0 content-start gap-2.5";

type DeliveryReceiptDeliveryInfoFieldsProps = {
	isReadonly: boolean;
	isTransactionNumberReadonly?: boolean;
	values: DeliveryReceiptFormValues;
	termOptions: AppAdvancedDropdownOption[];
	onUpdateField: DeliveryReceiptFieldUpdater<DeliveryReceiptFormValues>;
};

/** Section 2 "Delivery Information": DR identity, dates, delivery status, receiver and proof of delivery. */
export function DeliveryReceiptDeliveryInfoFields({
	isReadonly,
	isTransactionNumberReadonly = false,
	termOptions,
	onUpdateField,
	values,
}: DeliveryReceiptDeliveryInfoFieldsProps) {
	return (
		<div className={FieldsClassName}>
			<TextField
				id="delivery-receipt-transaction-no"
				label="DR No."
				isRequired
				readOnly={isReadonly || isTransactionNumberReadonly}
				value={values.transactionNo}
				onChange={(value) => onUpdateField("transactionNo", value)}
			/>
			<DateField
				id="delivery-receipt-document-date"
				label="DR Date"
				isRequired
				readOnly={isReadonly}
				value={values.documentDate}
				onChange={(value) => onUpdateField("documentDate", value)}
			/>
			<FieldShell controlId="delivery-receipt-status" label="Delivery Status">
				<AppAdvancedDropdown
					id="delivery-receipt-status"
					value={values.status}
					readOnly
					options={DeliveryReceiptStatusOptions}
					placeholder="Draft"
					searchPlaceholder="Search status"
					onChange={(value) => onUpdateField("status", String(value))}
				/>
			</FieldShell>
			<DateField
				id="delivery-receipt-delivery-date"
				label="Actual Delivery Date"
				readOnly={isReadonly}
				value={values.deliveryDate}
				onChange={(value) => onUpdateField("deliveryDate", value)}
			/>
			{/* Not in the reference UI; kept because terms are required and feed the Sales Invoice due date. */}
			<FieldShell controlId="delivery-receipt-terms" label="Terms of Payment" isRequired>
				<AppAdvancedDropdown
					id="delivery-receipt-terms"
					value={values.terms}
					readOnly={isReadonly}
					options={termOptions}
					placeholder="--Select Terms--"
					searchPlaceholder="Search terms"
					onChange={(value) => onUpdateField("terms", String(value))}
				/>
			</FieldShell>
			<DateField
				id="delivery-receipt-due-date"
				label="Due Date"
				readOnly={isReadonly}
				value={values.dueDate}
				onChange={(value) => onUpdateField("dueDate", value)}
			/>
			<TextField
				id="delivery-receipt-received-by"
				label="Received By"
				readOnly={isReadonly}
				value={values.receivedBy}
				onChange={(value) => onUpdateField("receivedBy", value)}
			/>
			<FieldShell controlId="delivery-receipt-proof-of-delivery" label="Proof of Delivery">
				<DeliveryReceiptFileAttachmentFields
					attachments={values.proofOfDelivery ?? []}
					otherAttachments={values.attachments ?? []}
					isReadonly={isReadonly}
					inputId="delivery-receipt-proof-of-delivery"
					inputName="deliveryReceiptProofOfDelivery"
					uploadTitle="Attach Proof of Delivery"
					onAttachmentsChange={(attachments) => onUpdateField("proofOfDelivery", attachments)}
				/>
			</FieldShell>
		</div>
	);
}

type DeliveryReceiptLogisticsFieldsProps = {
	isReadonly: boolean;
	values: DeliveryReceiptFormValues;
	vehicleTypeOptions: AppAdvancedDropdownOption[];
	canCreateVehicleType: boolean;
	responsibilityCenterOptions: AppAdvancedDropdownOption[];
	onUpdateField: DeliveryReceiptFieldUpdater<DeliveryReceiptFormValues>;
};

/**
 * Section 3 "Vehicle & Logistics".
 * Accounting-Only DR (2026-11-20): no Warehouse field; warehouse and inventory controls are excluded this release.
 */
export function DeliveryReceiptLogisticsFields({
	isReadonly,
	vehicleTypeOptions,
	canCreateVehicleType,
	responsibilityCenterOptions,
	onUpdateField,
	values,
}: DeliveryReceiptLogisticsFieldsProps) {
	const [isVehicleTypeDrawerOpen, setIsVehicleTypeDrawerOpen] = useState(false);

	return (
		<div className={FieldsClassName}>
			<FieldShell controlId="delivery-receipt-vehicle-type" label="Vehicle Type">
				<AppAdvancedDropdown
					id="delivery-receipt-vehicle-type"
					value={values.vehicleType}
					readOnly={isReadonly}
					options={vehicleTypeOptions}
					placeholder="--Select Vehicle Type--"
					searchPlaceholder="Search vehicle type"
					addAction={!isReadonly && canCreateVehicleType ? { label: "Add Vehicle Type", onClick: () => setIsVehicleTypeDrawerOpen(true) } : undefined}
					onChange={(value) => {
						const vehicleType = Array.isArray(value) ? String(value[0] ?? "") : String(value ?? "");
						onUpdateField("vehicleType", vehicleType);
						// The vehicle type's code is its plate number (option label); clearing the type keeps the typed plate.
						const plateNo = vehicleTypeOptions.find((option) => option.value === vehicleType)?.label;
						if (vehicleType && plateNo) onUpdateField("plateNo", plateNo);
					}}
				/>
			</FieldShell>
			<TextField
				id="delivery-receipt-driver-name"
				label="Driver Name"
				readOnly={isReadonly}
				value={values.driverName}
				onChange={(value) => onUpdateField("driverName", value)}
			/>
			<TextField
				id="delivery-receipt-plate-no"
				label="Plate No."
				readOnly={isReadonly}
				value={values.plateNo}
				onChange={(value) => onUpdateField("plateNo", value)}
			/>
			<TextField
				id="delivery-receipt-delivery-route"
				label="Delivery Route"
				readOnly={isReadonly}
				value={values.deliveryRoute}
				onChange={(value) => onUpdateField("deliveryRoute", value)}
			/>
			<FieldShell controlId="delivery-receipt-res-center" label="Responsibility Center" isRequired>
				<AppAdvancedDropdown
					id="delivery-receipt-res-center"
					value={values.resCenter}
					readOnly={isReadonly}
					options={responsibilityCenterOptions}
					placeholder="--Select Responsibility Center--"
					searchPlaceholder="Search responsibility center"
					onChange={(value) => onUpdateField("resCenter", String(value))}
				/>
			</FieldShell>
			<FieldShell controlId="delivery-receipt-address" label="Ship-to Address">
				<AppLimitedTextarea
					id="delivery-receipt-address"
					value={values.address}
					maxLength={500}
					readOnly={isReadonly}
					placeholder="Enter ship-to address..."
					className={`${FieldClassName} min-h-20 py-2`}
					showCounter={false}
					onChange={(event) => onUpdateField("address", event.target.value)}
				/>
			</FieldShell>
			{canCreateVehicleType ? (
				<VehicleTypesDrawer
					isOpen={isVehicleTypeDrawerOpen}
					mode="add"
					onClose={() => setIsVehicleTypeDrawerOpen(false)}
					onSaved={(vehicleType) => {
						onUpdateField("vehicleType", vehicleType.name);
						onUpdateField("plateNo", vehicleType.code);
					}}
				/>
			) : null}
		</div>
	);
}
