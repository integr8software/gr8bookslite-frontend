import type { ReactNode } from "react";
import type { Row, Table } from "@tanstack/react-table";

export type ModuleTableSizingColumn = {
	id: string;
	width: number;
	minWidth: number;
	preserveWidth?: boolean;
};

export type ModuleTableProps<TData> = {
	columnWidths?: Record<string, string>;
	emptyDescription?: string;
	emptyIcon?: ReactNode;
	emptyTitle?: string;
	enableColumnReorder?: boolean;
	enableColumnResizing?: boolean;
	fitColumnsToContainer?: boolean;
	isLoading?: boolean;
	isSyncing?: boolean;
	lastSyncedAt?: number | string | Date | null;
	showSyncDate?: boolean;
	syncTimestampLabel?: string;
	maxHeightClassName?: string;
	minWidthClassName?: string;
	paginationLabel?: string;
	paginationDensity?: "compact" | "default";
	density?: "compact" | "default";
	paginationPageLimit?: number;
	paginationStorageKey?: string;
	paginationTotalRows?: number;
	pageSizeOptions?: number[];
	renderRow: (row: Row<TData>) => ReactNode;
	rootClassName?: string;
	scrollContainerClassName?: string;
	skeletonRowCount?: number;
	stickyToolbarAndHeader?: boolean;
	stickyTopOffset?: number;
	table: Table<TData>;
	tableTitle?: ReactNode;
	toolbar?: ReactNode;
	useColumnSizing?: boolean;
	variant?: "embedded" | "standalone";
};

export type ModuleTableBodyProps<TData> = {
	emptyDescription: string;
	emptyIcon?: ReactNode;
	emptyTitle: string;
	isLoading: boolean;
	renderRow: (row: Row<TData>) => ReactNode;
	rows: Row<TData>[];
	skeletonRowCount: number;
	visibleColumnCount: number;
};

export type ModuleTablePaginationProps = {
	density?: "compact" | "default";
	firstRow: number;
	label: string;
	lastRow: number;
	page: number;
	pageLimit: number;
	pageSize: number;
	pageSizeOptions: number[];
	totalRows: number;
	totalPages: number;
	onPageChange: (page: number) => void;
	onPageSizeChange: (pageSize: number) => void;
};
