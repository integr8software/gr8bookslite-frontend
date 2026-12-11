import type { SortingState, VisibilityState } from "@tanstack/react-table";
import type {
	TransactionTypeStatus,
	TransactionTypeTableRecord,
	TransactionTypeTableColumnKey,
} from "@gr8books/frontend/products/books/types/item-management/inventory-transaction-type/TransactionTypeTypes";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const TransactionTypeHref =
	"/item-management/inventory-transaction-type";

export const TransactionTypeParentLabel = "Maintenance";

export const TransactionTypeTitle = "Inventory Transaction Types";

export const TransactionTypeDescription =
	"Maintain inventory transaction types used to classify goods receipt and goods issue movements.";

export const TransactionTypeDrawerFormId =
	"inventory-transaction-type-drawer-form";

export const TransactionTypePaginationStorageKey =
	"maintenance:inventory-transaction-type";
export const TransactionTypeTablePreferencesStorageKey =
	"gr8booksneo:inventory-transaction-type:table-preferences";
export const TransactionTypeTablePreferencesModuleKey =
	"maintenance:inventory-transaction-type";

export const TransactionTypeStatusOptions = [
	"Active",
	"Inactive",
] as const satisfies readonly TransactionTypeStatus[];

export const TransactionTypeDefaultStatus: TransactionTypeStatus = "Active";
export const TransactionTypeActiveStatus = TransactionTypeDefaultStatus;

export const TransactionTypeModuleOptions = [
	{
		label: "Goods Issue",
		value: "GI",
	},
	{
		label: "Goods Receipt",
		value: "GR",
	},
] as const;

export const TransactionTypeModuleDescriptions = {
	GI: "Issues goods out of inventory.",
	GR: "Receives goods into inventory.",
} as const;

export const TransactionTypeNamePlaceholder =
	"Enter inventory transaction type";

export const TransactionTypeAccountTitles = {
	accountsPayableTrade: "Accounts Payable - Trade",
	accountsReceivablesOthers: "Accounts Receivables - Others",
	badOrderExpense: "Bad Order Expense",
	costOfSalesMerchandise: "Cost of Sales - Merchandise",
	expenseOperatingSupplies: "Expense - Operating Supplies",
	inventoryMerchandise: "Inventory - Merchandise",
	salesReturnsAndAllowances: "Sales Returns and Allowances",
	spoilageExpense: "Spoilage Expense",
} as const;

export const TransactionTypeTableColumns: Array<
	| {
			className: string;
			key: TransactionTypeTableColumnKey;
			label: string;
	  }
	| {
			className: string;
			label: string;
	  }
> = [
	{
		key: "name",
		label: "Name",
		className: "w-[18%]",
	},
	{
		key: "description",
		label: "Description",
		className: "w-[24%]",
	},
	{
		key: "moduleLabel",
		label: "Module",
		className: "w-[17%]",
	},
	{
		key: "accountLabel",
		label: "Account Title",
		className: "w-[20%]",
	},
	{
		key: "status",
		label: "Status",
		className: "w-[9%]",
	},
	{ key: "createdBy", label: "Created By", className: "w-[10%]" },
	{ key: "createdAt", label: "Date Created", className: "w-[12%]" },
	{ key: "updatedBy", label: "Updated By", className: "w-[10%]" },
	{ key: "updatedAt", label: "Date Modified", className: "w-[12%]" },
	{
		label: "Action",
		className: "w-[12%] text-center",
	},
] as const;

export const TransactionTypeDefaultColumnOrder =
	TransactionTypeTableColumns.map((column) =>
		"key" in column ? column.key : "actions",
	);
export const TransactionTypeDefaultColumnVisibility: VisibilityState = {
	createdBy: false,
	createdAt: false,
	updatedBy: false,
	updatedAt: false,
};
export const TransactionTypeDefaultSorting: SortingState = [
	{ id: "name", desc: false },
];

export const TransactionTypeExportColumns: ModuleTableExportColumn<TransactionTypeTableRecord>[] =
	TransactionTypeTableColumns.flatMap((column) =>
		"key" in column
			? [
					{
						header: column.label,
						id: column.key satisfies TransactionTypeTableColumnKey,
						value: column.key,
					},
				]
			: [],
	);

export const TransactionTypeActionCopy = {
	add: {
		title: "New Inventory Transaction Type",
		description:
			"Create an inventory movement classification and map it to goods receipt or goods issue.",
	},
	edit: {
		title: "Edit Inventory Transaction Type",
		description:
			"Update the inventory movement details, module availability, and account mapping.",
	},
	view: {
		title: "View Inventory Transaction Type",
		description:
			"Review the selected goods movement and account mapping for this inventory transaction type.",
	},
} as const;
