export type {
	ItemActionMode,
	ItemCategoryAccountingSetup,
	ItemCategoryAccountingRequirements,
	ItemCategoryAccountingSetupMode,
	ItemCategoryAccountingSetupStatus,
	ItemCategoryAccountingSetupStatusFilter,
	ItemCategoryFormErrors,
	ItemCategoryFormValues,
	ItemBehavior,
	ItemCategoryPermissions,
	ItemCategoryStatusFilter,
	ItemCategoryTableColumnKey,
	ItemCategoryTableFiltersProps,
	ItemCategoryTableProps,
	ItemCategoryTableRowData,
	ItemRecord,
	ItemSetupKind,
	ItemSetupRecord,
	ItemStatus,
} from "@/app/src/products/accounting/types/item-management/items/ItemManagementTypes";

import type {
	ItemBehavior,
	ItemCategoryAccountingSetup,
	ItemCategoryAccountingSetupMode,
	ItemCategoryPermissions,
	ItemCategoryTableRowData,
	ItemSetupRecord,
	ItemStatus,
} from "@/app/src/products/accounting/types/item-management/items/ItemManagementTypes";

export type ItemCategoryStatistics = {
	totalCount: number;
	activeCount: number;
	inactiveCount: number;
	configuredCount: number;
	inheritedCount: number;
	subcategoryLockedCount: number;
};

export type ItemCategoryListResponse = {
	categories: ItemCategoryTableRowData[];
	records: ItemSetupRecord[];
	permissions: ItemCategoryPermissions;
	statistics: ItemCategoryStatistics;
};

export type ItemCategorySavePayload = {
	id?: string;
	parentId: string;
	values: {
		name: string;
		parentId: string;
		description: string;
		accountingSetupMode: ItemCategoryAccountingSetupMode;
		accountingSetup: ItemCategoryAccountingSetup;
		requiresInventoryAccount: boolean;
		requiresSalesAccount: boolean;
		requiresCostOfSalesAccount: boolean;
		requiresExpenseAccount: boolean;
		behaviors: ItemBehavior[];
		allowSubCategory: boolean;
		status: ItemStatus;
	};
};
