import type { ReactNode, RefObject } from "react";
import type { LucideIcon } from "lucide-react";

export type ModuleDataEntryColumn<TRow> = {
  header: string;
  wrapHeader?: boolean;
  id: string;
  isRequired?: boolean;
  isRemovable?: boolean;
  preserveWidth?: boolean;
  stickyLeft?: boolean;
  width?: number;
  widthClassName: string;
  widthMode?: "auto" | "fixed";
  renderCell: (row: TRow, index: number, context: ModuleDataEntryCellContext) => ReactNode;
};

export type ModuleDataEntryCellContext = {
  fieldId: string;
  fieldName: string;
  focusableTabIndex: number;
};

export type ModuleDataEntryColumnOption = {
  id: string;
  isHideable?: boolean;
  isRequired?: boolean;
  isRequirementConfigurable?: boolean;
  isVisible: boolean;
  label: string;
  width?: number;
  widthMode?: "auto" | "fixed";
};

export type ModuleDataEntryAddColumnOption = {
  id: string;
  label: string;
};

export type ModuleDataEntryExportOption = {
  id: string;
  label: string;
  onSelect: () => void;
};

export type ModuleDataEntryToolbarAction = {
  disabled?: boolean;
  icon?: LucideIcon;
  id: string;
  label: string;
  onSelect: () => void;
};

export type ModuleDataEntryAddMenuAction = {
  disabled?: boolean;
  icon?: LucideIcon;
  id: string;
  label: string;
  onSelect: () => void;
};

export type ModuleDataEntryClearAction = "all" | "with-data" | "incomplete" | "no-data";

export type ModuleDataEntryCellTarget = {
  columnId: string;
  columnIndex: number;
  rowId: string;
  rowIndex: number;
};

export type ModuleDataEntrySelection =
  | { type: "all" }
  | { type: "cell"; columnId: string; rowId: string }
  | { type: "column"; columnId: string }
  | { type: "row"; rowId: string };

export type ModuleDataEntryProps<TRow extends { id: string }> = {
  disableClipboardShortcuts?: boolean;
  addButtonLabel?: string;
  hideAddButton?: boolean;
  addMenuActions?: ModuleDataEntryAddMenuAction[];
  columnResetLabel?: string;
  columns: ModuleDataEntryColumn<TRow>[];
  description?: string;
  emptyRowLabel?: string;
  error?: string;
  exportOptions?: ModuleDataEntryExportOption[];
  footerDetails?: ReactNode;
  headerActions?: ReactNode;
  headerActionsPortalTarget?: HTMLElement | null;
  summaryCells?: Record<string, ReactNode>;
  summaryEndContent?: ReactNode;
  summaryEndColumnId?: string;
  summaryRowHeader?: ReactNode;
  toolbarActions?: ModuleDataEntryToolbarAction[];
  canConfigureColumnsWhenReadonly?: boolean;
  canManageRowsWhenReadonly?: boolean;
  stickySummaryRow?: boolean;
  autoGrow?: boolean;
  maxVisibleRows?: number;
  fitColumnsToContainer?: boolean;
  /** Columns that keep their given width. Other columns fit their header and data. */
  manualWidthColumnIds?: readonly string[];
  isDraggable?: boolean;
  isReadonly: boolean;
  isRowReadonly?: (row: TRow) => boolean;
  /** Highlights a row that has a validation error (e.g. qty above the allowed balance). */
  isRowInvalid?: (row: TRow) => boolean;
  isRowNumberColumnFixed?: boolean;
  rowNumberColumnWidth?: number;
  rows: TRow[];
  title: ReactNode;
  hideHeader?: boolean;
  hideFooter?: boolean;
  hideRowActionMenu?: boolean;
  isSquare?: boolean;
  embedded?: boolean;
  sectionNumber?: number | string;
  collapsible?: boolean;
  inlineCollapsible?: boolean;
  integratedHeader?: boolean;
  bordered?: boolean;
  defaultCollapsed?: boolean;
  collapseOnHeaderClick?: boolean;
  addColumnOptions?: ModuleDataEntryAddColumnOption[];
  columnOptions?: ModuleDataEntryColumnOption[];
  getCellValue?: (row: TRow, columnId: string) => string;
  onAddColumn?: (columnId: string) => void;
  onAddRows: (count: number) => void;
  onAutoColumnWidth?: (columnId: string) => void;
  onClearCell?: (rowId: string, columnId: string) => void;
  onClearRows?: (action: ModuleDataEntryClearAction) => void;
  onClearSelectedRow?: (rowId: string | null) => void;
  onClearRow?: (rowId: string) => void;
  onDuplicateRow?: (rowId: string) => void;
  onExport?: () => void;
  onFitColumnWidth?: (columnId: string) => void;
  onImport?: () => void;
  onInsertRow?: (rowId: string, position: "above" | "below") => void;
  onMoveColumn?: (fromColumnId: string, toColumnId: string) => void;
  onMoveRow: (fromRowId: string, toRowId: string) => void;
  onRemoveColumn?: (columnId: string) => void;
  onRemoveRow: (rowId: string) => void;
  onResetColumns?: () => void;
  onPasteCells?: (target: ModuleDataEntryCellTarget, rows: string[][]) => void;
  onToggleColumnRequired?: (columnId: string, isRequired: boolean) => void;
  onToggleColumnVisibility?: (columnId: string, isVisible: boolean) => void;
  onUpdateColumnHeader?: (columnId: string, header: string) => void;
  onUpdateColumnWidth?: (columnId: string, width: number) => void;
};

export type ModuleDataEntryTableProps<TRow extends { id: string }> = {
  disableClipboardShortcuts?: boolean;
  columns: ModuleDataEntryColumn<TRow>[];
  emptyRowLabel: string;
  getCellValue?: (row: TRow, columnId: string) => string;
  canConfigureColumnsWhenReadonly: boolean;
  stickySummaryRow?: boolean;
  autoGrow?: boolean;
  maxVisibleRows?: number;
  fitColumnsToContainer?: boolean;
  /** Columns that keep their given width. Other columns fit their header and data. */
  manualWidthColumnIds?: readonly string[];
  isDraggable: boolean;
  isReadonly: boolean;
  hideRowActionMenu?: boolean;
  isRowReadonly?: (row: TRow) => boolean;
  isRowInvalid?: (row: TRow) => boolean;
  isRowNumberColumnFixed: boolean;
  rowNumberColumnWidth?: number;
  rows: TRow[];
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  summaryCells?: Record<string, ReactNode>;
  summaryEndContent?: ReactNode;
  summaryEndColumnId?: string;
  summaryRowHeader?: ReactNode;
  onAddRows?: (count: number) => void;
  onAutoColumnWidth?: (columnId: string) => void;
  onClearCell?: (rowId: string, columnId: string) => void;
  onSelectedRowChange?: (rowId: string | null) => void;
  onClearRow?: (rowId: string) => void;
  onDuplicateRow?: (rowId: string) => void;
  onFitColumnWidth?: (columnId: string) => void;
  onInsertRow?: (rowId: string, position: "above" | "below") => void;
  onHideColumn?: (columnId: string) => void;
  onMoveColumn?: (fromColumnId: string, toColumnId: string) => void;
  onMoveRow: (fromRowId: string, toRowId: string) => void;
  onPasteCells?: (target: ModuleDataEntryCellTarget, rows: string[][]) => void;
  onRemoveColumn?: (columnId: string) => void;
  onRemoveRow: (rowId: string) => void;
  onUpdateColumnHeader?: (columnId: string, header: string) => void;
  onUpdateColumnWidth?: (columnId: string, width: number) => void;
};

export type ModuleDataEntryAddButtonProps = {
  align?: "left" | "right";
  actions?: ModuleDataEntryAddMenuAction[];
  isOpen: boolean;
  label?: string;
  onAddRows: (count: number) => void;
  onOpenChange: (isOpen: boolean) => void;
};

export type ModuleDataEntryClearButtonProps = {
  align?: "left" | "right";
  isOpen: boolean;
  onClearSelectedRow?: () => void;
  onClearRows: (action: ModuleDataEntryClearAction) => void;
  onOpenChange: (isOpen: boolean) => void;
};

export type ModuleDataEntryAddColumnButtonProps = {
  align?: "left" | "right";
  options: ModuleDataEntryAddColumnOption[];
  onAddColumn: (columnId: string) => void;
};

export type ModuleDataEntryColumnSettingsButtonProps = {
  align?: "left" | "right";
  columns: ModuleDataEntryColumnOption[];
  columnResetLabel?: string;
  menuZIndex?: number;
  onMoveColumn?: (fromColumnId: string, toColumnId: string) => void;
  onResetColumns?: () => void;
  onAutoColumnWidth?: (columnId: string) => void;
  onToggleColumnRequired?: (columnId: string, isRequired: boolean) => void;
  onToggleColumnVisibility?: (columnId: string, isVisible: boolean) => void;
  onUpdateColumnHeader?: (columnId: string, header: string) => void;
  onUpdateColumnWidth?: (columnId: string, width: number) => void;
};

export type ModuleDataEntryExportButtonProps = {
  align?: "left" | "right";
  options: ModuleDataEntryExportOption[];
};
