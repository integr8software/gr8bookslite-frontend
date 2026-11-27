import type { DeliveryReceiptLineEntry } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import { formatDeliveryReceiptQuantity } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
	AppAdvancedDropdown,
	type AppAdvancedDropdownOption,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import {
	DeliveryReceiptEntryAmountInput,
	DeliveryReceiptEntryTextInput,
} from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/entries/DeliveryReceiptEntryCellControls";

type DeliveryReceiptEntryColumnKind = "amount" | "dropdown" | "text";

type DeliveryReceiptEntryColumnConfig = {
	header: string;
	id: keyof DeliveryReceiptLineEntry;
	kind: DeliveryReceiptEntryColumnKind;
	options?: AppAdvancedDropdownOption[];
	width: number;
	widthClassName: string;
};

type DeliveryReceiptEntryUpdater = (
	rowId: string,
	updates: Partial<DeliveryReceiptLineEntry>,
) => void;

export function createDeliveryReceiptLineColumns(
	isReadonly: boolean,
	onUpdateEntry: DeliveryReceiptEntryUpdater,
	uomOptions: AppAdvancedDropdownOption[] = [],
): ModuleDataEntryColumn<DeliveryReceiptLineEntry>[] {
	return DeliveryReceiptEntryColumnConfigs.map((column) => ({
		...column,
		options: column.id === "uom" ? uomOptions : column.options,
		header: column.header,
		id: column.id,
		width: column.width,
		widthClassName: column.widthClassName,
		renderCell: (row, _index, context) => (
			<DeliveryReceiptEntryCell
				column={column}
				fieldId={context.fieldId}
				fieldName={context.fieldName}
				isReadonly={isReadonly}
				row={row}
				onUpdateEntry={onUpdateEntry}
			/>
		),
	}));
}

function DeliveryReceiptEntryCell({
	column,
	fieldId,
	fieldName,
	isReadonly,
	onUpdateEntry,
	row,
}: {
	column: DeliveryReceiptEntryColumnConfig;
	fieldId: string;
	fieldName: string;
	isReadonly: boolean;
	onUpdateEntry: DeliveryReceiptEntryUpdater;
	row: DeliveryReceiptLineEntry;
}) {
	const value = String(row[column.id] ?? "");

	if (column.id === "currentRemainingQuantity" || column.id === "remainingQuantity") {
		// Blank only when the row is not linked to an SO line; a fully delivered line shows 0.00.
		// Wrapped in a span because the readonly cell hides plain numeric-zero strings.
		// A negative projected qty means this DR exceeds the remaining SO qty; saving is blocked.
		if (value === "") return <ModuleDataEntryReadonlyCell align="right" value="" />;
		const quantity = parseMoneyNumberInput(value);
		const isOverDelivered = quantity < -0.000001;
		return (
			<ModuleDataEntryReadonlyCell
				align="right"
				title={isOverDelivered ? "DR qty exceeds the remaining Sales Order qty." : undefined}
				value={
					<span className={isOverDelivered ? "module-data-entry-error-text" : undefined}>
						{isOverDelivered ? `-${formatDeliveryReceiptQuantity(-quantity, { showZero: true })}` : formatDeliveryReceiptQuantity(quantity, { showZero: true })}
					</span>
				}
			/>
		);
	}

	if (column.id === "previouslyDeliveredQuantity") {
		// Qty of this SO line on other non-cancelled DRs; blank when the row is not linked to an SO line.
		return (
			<ModuleDataEntryReadonlyCell
				align="right"
				value={value === "" ? "" : <span>{formatDeliveryReceiptQuantity(parseMoneyNumberInput(value), { showZero: true })}</span>}
			/>
		);
	}

	// Multi-SO DR: the Sales Order each line delivers (read-only, set by Copy From).
	if (column.id === "sourceSalesOrderNo") {
		return <ModuleDataEntryReadonlyCell value={value} />;
	}

	if (column.id === "salesOrderQuantity") {
		return (
			<ModuleDataEntryReadonlyCell
				align="right"
				value={formatDeliveryReceiptQuantity(parseMoneyNumberInput(value))}
			/>
		);
	}

	if (column.kind === "dropdown") {
		return (
			<EntryDropdown
				id={fieldId}
				name={fieldName}
				options={column.options ?? []}
				readOnly={isReadonly}
				value={value}
				onChange={(nextValue) =>
					onUpdateEntry(row.id, { [column.id]: nextValue })
				}
			/>
		);
	}

	if (column.kind === "amount") {
		return (
			<EntryAmountInput
				id={fieldId}
				name={fieldName}
				value={parseMoneyNumberInput(value) === 0 ? "" : value}
				readOnly={isReadonly}
				onValueChange={(nextValue) =>
					onUpdateEntry(row.id, { [column.id]: nextValue })
				}
			/>
		);
	}

	return (
		<DeliveryReceiptEntryTextInput
			id={fieldId}
			name={fieldName}
			value={value}
			readOnly={isReadonly}
			onChange={(nextValue) => onUpdateEntry(row.id, { [column.id]: nextValue })}
		/>
	);
}

function EntryDropdown({
	id,
	name,
	onChange,
	options,
	readOnly,
	value,
}: {
	id: string;
	name: string;
	onChange: (value: string) => void;
	options: AppAdvancedDropdownOption[];
	readOnly: boolean;
	value: string;
}) {
	return (
		<AppAdvancedDropdown
			id={id}
			name={name}
			className={EntryDropdownClassName}
			value={value}
			options={options}
			placeholder=""
			readOnly={readOnly}
			onChange={(nextValue) => onChange(String(nextValue))}
		/>
	);
}

function EntryAmountInput({
	id,
	name,
	onValueChange,
	readOnly,
	value,
}: {
	id: string;
	name: string;
	onValueChange: (value: string) => void;
	readOnly: boolean;
	value: string;
}) {
	return (
		<DeliveryReceiptEntryAmountInput
			id={id}
			name={name}
			value={value}
			readOnly={readOnly}
			onValueChange={onValueChange}
		/>
	);
}

const DeliveryReceiptEntryColumnConfigs = [
	column("SO No.", "sourceSalesOrderNo", "text", 120, "w-[7.5rem]"),
	column("Item Code *", "itemCode", "text", 105, "w-[6.5625rem]"),
	column("Item Name *", "name", "text", 170, "w-[10.625rem]"),
	column("UOM *", "uom", "dropdown", 72, "w-[4.5rem]"),
	column("SO Qty", "salesOrderQuantity", "amount", 82, "w-[5.125rem]"),
	column("Prev. Delivered", "previouslyDeliveredQuantity", "amount", 110, "w-[6.875rem]"),
	column("DR Qty *", "quantity", "amount", 82, "w-[5.125rem]"),
	column("Current Remaining Qty", "currentRemainingQuantity", "amount", 170, "w-[10.625rem]"),
	column("Remaining Qty", "remainingQuantity", "amount", 120, "w-[7.5rem]"),
	column("Barcode", "barcode", "text", 120, "w-[7.5rem]"),
	column("Description", "description", "text", 180, "w-[11.25rem]"),
	column("Color", "color", "text", 90, "w-[5.625rem]"),
	column("Brand", "brand", "text", 90, "w-[5.625rem]"),
	column("Size", "size", "text", 75, "w-[4.6875rem]"),
	column("Model", "model", "text", 90, "w-[5.625rem]"),
	column("Responsibility Center", "responsibilityCenter", "text", 145, "w-[9.0625rem]"),
	column("Particulars", "particulars", "text", 145, "w-[9.0625rem]"),
];

function column(
	header: string,
	id: keyof DeliveryReceiptLineEntry,
	kind: DeliveryReceiptEntryColumnKind,
	width: number,
	widthClassName: string,
	options?: AppAdvancedDropdownOption[],
): DeliveryReceiptEntryColumnConfig {
	return {
		header,
		id,
		kind,
		options,
		width,
		widthClassName,
	};
}

const EntryDropdownClassName =
	"[&_.app-advanced-dropdown-control]:h-10 [&_.app-advanced-dropdown-control]:rounded-none [&_.app-advanced-dropdown-control]:border-0 [&_.app-advanced-dropdown-control]:bg-transparent [&_.app-advanced-dropdown-control]:px-3 [&_.app-advanced-dropdown-control]:shadow-none [&_.app-advanced-dropdown-control]:focus:ring-2 [&_.app-advanced-dropdown-control]:focus:ring-inset [&_.app-advanced-dropdown-control]:focus:ring-skyblue/35";
