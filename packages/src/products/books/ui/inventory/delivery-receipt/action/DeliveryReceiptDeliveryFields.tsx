import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { DeliveryReceiptStatusOptions } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import type { DeliveryReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import {
	DateField,
	FieldShell,
	TextField,
	type DeliveryReceiptFieldUpdater,
} from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptFieldControls";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

type DeliveryReceiptDeliveryFieldsProps = {
	isReadonly: boolean;
	isTransactionNumberReadonly?: boolean;
	values: DeliveryReceiptFormValues;
	warehouseOptions: AppAdvancedDropdownOption[];
	termOptions: AppAdvancedDropdownOption[];
	responsibilityCenterOptions: AppAdvancedDropdownOption[];
	onUpdateField: DeliveryReceiptFieldUpdater<DeliveryReceiptFormValues>;
};

export function DeliveryReceiptDeliveryFields({
	isReadonly,
	isTransactionNumberReadonly = false,
	warehouseOptions,
	termOptions,
	responsibilityCenterOptions,
	onUpdateField,
	values,
}: DeliveryReceiptDeliveryFieldsProps) {
	return (
		<div className="transaction-compact-fields transaction-square-compact-fields delivery-receipt-form-fields grid min-w-0 content-start gap-2.5 xl:grid-cols-2">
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
			<TextField id="delivery-receipt-so-no" label="SO No." readOnly value={values.soNo} onChange={(value) => onUpdateField("soNo", value)} />
			<TextField id="delivery-receipt-pl-no" label="PL No" readOnly value={values.plNo} onChange={(value) => onUpdateField("plNo", value)} />
			<DateField
				id="delivery-receipt-delivery-date"
				label="Delivery Date"
				readOnly={isReadonly}
				value={values.deliveryDate}
				onChange={(value) => onUpdateField("deliveryDate", value)}
			/>
			<FieldShell controlId="delivery-receipt-status" label="Status">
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
			<TextField
				id="delivery-receipt-address"
				label="Party Address"
				readOnly={isReadonly}
				value={values.address}
				onChange={(value) => onUpdateField("address", value)}
			/>
			<FieldShell controlId="delivery-receipt-branch" label="Warehouse" isRequired>
				<AppAdvancedDropdown
					id="delivery-receipt-branch"
					value={values.branch}
					readOnly={isReadonly}
					options={warehouseOptions}
					placeholder="--Select Warehouse--"
					searchPlaceholder="Search warehouse"
					onChange={(value) => onUpdateField("branch", String(value))}
				/>
			</FieldShell>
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
				id="delivery-receipt-driver-name"
				label="Driver Name"
				readOnly={isReadonly}
				value={values.driverName}
				onChange={(value) => onUpdateField("driverName", value)}
			/>
			<TextField
				id="delivery-receipt-plate-no"
				label="Plate No"
				readOnly={isReadonly}
				value={values.plateNo}
				onChange={(value) => onUpdateField("plateNo", value)}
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
		</div>
	);
}
