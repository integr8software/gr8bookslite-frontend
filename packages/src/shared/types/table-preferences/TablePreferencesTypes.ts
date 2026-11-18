import type {
	ColumnOrderState,
	ColumnSizingState,
	OnChangeFn,
	SortingState,
	VisibilityState,
} from "@tanstack/react-table";

export type TablePreferences = {
	columnOrder: ColumnOrderState;
	columnSizing?: ColumnSizingState;
	columnVisibility: VisibilityState;
	sorting: SortingState;
};

export type TablePreferencesState = TablePreferences & {
	columnSizing: ColumnSizingState;
	setColumnOrder: OnChangeFn<ColumnOrderState>;
	setColumnSizing: OnChangeFn<ColumnSizingState>;
	setColumnVisibility: OnChangeFn<VisibilityState>;
	setSorting: OnChangeFn<SortingState>;
};

export type UseTablePreferencesOptions = {
	defaultColumnOrder: ColumnOrderState;
	defaultColumnSizing?: ColumnSizingState;
	defaultColumnVisibility: VisibilityState;
	defaultSorting: SortingState;
	moduleKey: string;
	storageKey: string;
};
