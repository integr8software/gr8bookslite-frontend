import { useServiceInvoiceServiceOptions } from "@gr8books/frontend/products/books/hooks/sales/service-invoice/useServiceInvoiceServiceOptions";
import type { ServiceInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import {
	AppAdvancedDropdown,
	type AppAdvancedDropdownOption,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import {
	ServiceInvoiceEntryAmountInput,
	ServiceInvoiceEntryTextInput,
} from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/ServiceInvoiceEntryCellControls";

type ServiceInvoiceServiceDetailColumnKind =
	| "amount"
	| "boolean"
	| "dropdown"
	| "service"
	| "text";

type ServiceInvoiceServiceDetailColumnConfig = {
	header: string;
	id: keyof ServiceInvoiceLineEntry;
	kind: ServiceInvoiceServiceDetailColumnKind;
	options?: AppAdvancedDropdownOption[];
	width: number;
	widthClassName: string;
};

type ServiceInvoiceServiceDetailUpdater = (
	rowId: string,
	updates: Partial<ServiceInvoiceLineEntry>,
) => void;

export function createServiceInvoiceServiceDetailColumns(
	isReadonly: boolean,
	onUpdateEntry: ServiceInvoiceServiceDetailUpdater,
	lineErrors: Record<
		string,
		Partial<Record<keyof ServiceInvoiceLineEntry, string>>
	> = {},
): ModuleDataEntryColumn<ServiceInvoiceLineEntry>[] {
	return ServiceInvoiceServiceDetailColumnConfigs.map((column) => ({
		header: column.header,
		id: column.id,
		width: column.width,
		widthClassName: column.widthClassName,
		renderCell: (row, _index, context) => (
			<ServiceInvoiceEntryCell
				column={column}
				fieldId={context.fieldId}
				fieldName={context.fieldName}
				isInvalid={Boolean(lineErrors[row.id]?.[column.id])}
				isReadonly={isReadonly}
				row={row}
				onUpdateEntry={onUpdateEntry}
			/>
		),
	}));
}

function ServiceInvoiceEntryCell({
	column,
	fieldId,
	fieldName,
	isInvalid,
	isReadonly,
	onUpdateEntry,
	row,
}: {
	column: ServiceInvoiceServiceDetailColumnConfig;
	fieldId: string;
	fieldName: string;
	isReadonly: boolean;
	isInvalid: boolean;
	onUpdateEntry: ServiceInvoiceServiceDetailUpdater;
	row: ServiceInvoiceLineEntry;
}) {
	const value = String(row[column.id]);

	if (column.kind === "boolean") {
		const isVatInclusive = column.id === "vatInclusive";
		const isVatInclusiveDisabled =
			isVatInclusive && row.vatable.toLowerCase() !== "true";

		return (
			<AppAdvancedDropdown
				id={fieldId}
				name={fieldName}
				className={EntryDropdownClassName}
				value={value}
				options={BooleanOptions}
				placeholder=""
				isClearable={false}
				isSearchable={false}
				readOnly={isReadonly || isVatInclusiveDisabled}
				onChange={(nextValue) => {
					const booleanValue = String(nextValue) === "True" ? "True" : "False";

					if (column.id === "vatable") {
						onUpdateEntry(row.id, {
							vatable: booleanValue,
							...(booleanValue === "False"
								? { vatInclusive: "False" }
								: {}),
						});
						return;
					}

					onUpdateEntry(row.id, { [column.id]: booleanValue });
				}}
			/>
		);
	}

	if (column.kind === "service") {
		return (
			<ServiceDropdown
				id={fieldId}
				name={fieldName}
				readOnly={isReadonly}
				value={value}
				onChange={(nextValue) =>
					onUpdateEntry(row.id, { [column.id]: nextValue })
				}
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
		const isCalculatedAmount =
			column.id === "netAmount" ||
			column.id === "vatAmount" ||
			column.id === "discountAmount" ||
			column.id === "grossAfterDiscount" ||
			column.id === "netOfVatAmount" ||
			column.id === "ewtType" ||
			column.id === "ewtAmount" ||
			column.id === "grossAmount";

		return (
			<EntryAmountInput
				id={fieldId}
				name={fieldName}
				value={value}
				readOnly={isReadonly || isCalculatedAmount}
				isInvalid={isInvalid}
				onValueChange={(nextValue) =>
					onUpdateEntry(row.id, { [column.id]: nextValue })
				}
			/>
		);
	}

	return (
		<ServiceInvoiceEntryTextInput
			id={fieldId}
			name={fieldName}
			value={value}
			readOnly={isReadonly}
			isInvalid={isInvalid}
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

/** Service line picker backed by Services; keeps a saved value visible even if that service is no longer active. */
function ServiceDropdown({
	id,
	name,
	onChange,
	readOnly,
	value,
}: {
	id: string;
	name: string;
	onChange: (value: string) => void;
	readOnly: boolean;
	value: string;
}) {
	const serviceOptions = useServiceInvoiceServiceOptions();
	const options =
		value && !serviceOptions.some((option) => option.value === value)
			? [{ name: value, value }, ...serviceOptions]
			: serviceOptions;

	return (
		<AppAdvancedDropdown
			id={id}
			name={name}
			className={EntryDropdownClassName}
			value={value}
			options={options}
			placeholder="Select service"
			readOnly={readOnly}
			onChange={(nextValue) => onChange(String(nextValue ?? ""))}
		/>
	);
}

function EntryAmountInput({
	id,
	isInvalid,
	name,
	onValueChange,
	readOnly,
	value,
}: {
	id: string;
	isInvalid: boolean;
	name: string;
	onValueChange: (value: string) => void;
	readOnly: boolean;
	value: string;
}) {
	return (
		<ServiceInvoiceEntryAmountInput
			id={id}
			name={name}
			value={value}
			readOnly={readOnly}
			isInvalid={isInvalid}
			onValueChange={onValueChange}
		/>
	);
}

const ServiceInvoiceServiceDetailColumnConfigs = [
	column(
		"Professional Service Type",
		"description",
		"service",
		260,
		"w-[16.25rem]",
	),
	column("Amount", "amount", "amount", 120, "w-[7.5rem]"),
	column("QTY", "quantity", "amount", 100, "w-[6.25rem]"),
	column("Gross", "netAmount", "amount", 140, "w-[8.75rem]"),
	column("Discount Rate", "discountPercent", "amount", 150, "w-[9.375rem]"),
	column("Discount Amount", "discountAmount", "amount", 160, "w-[10rem]"),
	column(
		"Gross After Discount",
		"grossAfterDiscount",
		"amount",
		180,
		"w-[11.25rem]",
	),
	column("VAT Amount", "vatAmount", "amount", 130, "w-[8.125rem]"),
	column("VATable", "vatable", "boolean", 110, "w-[6.875rem]"),
	column("VATInc", "vatInclusive", "boolean", 110, "w-[6.875rem]"),
	column(
		"Net of VAT Amount",
		"netOfVatAmount",
		"amount",
		180,
		"w-[11.25rem]",
	),
	column("Net Amount", "grossAmount", "amount", 140, "w-[8.75rem]"),
	column("EWT %", "ewtType", "amount", 100, "w-[6.25rem]"),
	column("EWT Amount", "ewtAmount", "amount", 130, "w-[8.125rem]"),
];

const BooleanOptions: AppAdvancedDropdownOption[] = [
	{ name: "True", value: "True" },
	{ name: "False", value: "False" },
];

function column(
	header: string,
	id: keyof ServiceInvoiceLineEntry,
	kind: ServiceInvoiceServiceDetailColumnKind,
	width: number,
	widthClassName: string,
	options?: AppAdvancedDropdownOption[],
): ServiceInvoiceServiceDetailColumnConfig {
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
