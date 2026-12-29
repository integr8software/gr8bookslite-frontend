import { ArrowDownToLine, ArrowUpToLine, ChevronDown, Copy, Eye, EyeOff, Folder, FolderOpen, Group, Image as ImageIcon, Lock, LockOpen, Minus, PanelLeftClose, PanelLeftOpen, Pencil, Search, Shapes, Table2, Trash2, Type, Ungroup, X } from "lucide-react";
import { type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode, useMemo, useRef, useState } from "react";
import type { SelectedElementKey } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportDesignerTypes";
import type {
  CustomizeReportField,
  CustomizeReportLine,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import {
  type CustomizeReportContextMenuAction,
  CustomizeReportItemContextMenu,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportItemContextMenu";
import { PurchaseRequestDefaultGroupId } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import {
  buildElementTree,
  type ElementTreeItem,
  type ElementTreeNode,
  getGroupPath,
  getItemDisplayName,
  getSelectedElementKey,
  groupFieldsByPageArea,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

type ElementVisibilityFilter = "all" | "visible" | "hidden";

const ElementVisibilityFilters: { label: string; value: ElementVisibilityFilter }[] = [
  { label: "All", value: "all" },
  { label: "Shown", value: "visible" },
  { label: "Hidden", value: "hidden" },
];

/** Actions the item list's right-click menu runs on the current selection (the clicked row is selected first). */
export type CustomizeReportElementsPanelActions = {
  onDeleteItem: (type: "field" | "line") => void;
  onDeleteSelection: () => void;
  onDuplicate: () => void;
  onGroup: () => void;
  onLayer: (action: "front" | "back") => void;
  onRenameGroup: (groupKey: string, name: string) => void;
  onSetSelectionVisibility: (visible: boolean) => void;
  onToggleLock: () => void;
  onUngroupGroup: (groupKey: string) => void;
};

export type DragSource = { kind: "items"; keys: SelectedElementKey[] } | { kind: "group"; key: string };

type ContextMenuTarget =
  | { kind: "item"; type: "field" | "line"; id: string; x: number; y: number }
  | { kind: "group"; key: string; x: number; y: number };

type CustomizeReportElementsPanelProps = {
  actions: CustomizeReportElementsPanelActions;
  fields: CustomizeReportField[];
  isOpen: boolean;
  isTableSelected: boolean;
  lines: CustomizeReportLine[];
  selectedElementSet: Set<SelectedElementKey>;
  tableY: number;
  onElementSelect: (event: MouseEvent<HTMLElement>, type: "field" | "line", id: string) => void;
  onGroupSelect: (event: MouseEvent<HTMLElement>, items: { type: "field" | "line"; id: string }[]) => void;
  /** Drag & drop: move items (or a whole folder) into the group at targetPath; an empty path means ungrouped. */
  onMoveToGroup: (source: DragSource, targetPath: string[]) => void;
  onOpenChange: (isOpen: boolean) => void;
  onRename: (type: "field" | "line", id: string, name: string) => void;
  onTableSelect: () => void;
  onToggleFieldVisibility: (fieldId: string) => void;
  onToggleLineVisibility: (lineId: string) => void;
};

function matchesFilter(item: { label: string; displayName?: string; visible: boolean }, search: string, filter: ElementVisibilityFilter) {
  if (filter === "visible" && !item.visible) {
    return false;
  }

  if (filter === "hidden" && item.visible) {
    return false;
  }

  return !search || getItemDisplayName(item).toLowerCase().includes(search) || item.label.toLowerCase().includes(search);
}

export function CustomizeReportElementsPanel({
  actions,
  fields,
  isOpen,
  isTableSelected,
  lines,
  onElementSelect,
  onGroupSelect,
  onMoveToGroup,
  onOpenChange,
  onRename,
  onTableSelect,
  onToggleFieldVisibility,
  onToggleLineVisibility,
  selectedElementSet,
  tableY,
}: CustomizeReportElementsPanelProps) {
  const [searchText, setSearchText] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<ElementVisibilityFilter>("all");
  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredFields = useMemo(
    () => fields.filter((field) => matchesFilter(field, normalizedSearch, visibilityFilter)),
    [fields, normalizedSearch, visibilityFilter],
  );
  const [collapsedGroupKeys, setCollapsedGroupKeys] = useState<Set<string>>(new Set());
  /** Row being renamed: "field:<id>", "line:<id>", or "group:<key>". */
  const [renamingKey, setRenamingKey] = useState<string | null>(null);
  const [contextMenuTarget, setContextMenuTarget] = useState<ContextMenuTarget | null>(null);
  const [dragSource, setDragSource] = useState<DragSource | null>(null);
  /** Highlighted drop spot: "field:<id>", "line:<id>", "group:<key>" or "section:<title>". */
  const [dropTargetKey, setDropTargetKey] = useState<string | null>(null);

  function getItemDragProps(type: "field" | "line", id: string): HTMLAttributes<HTMLDivElement> {
    const key = getSelectedElementKey(type, id);

    return {
      draggable: renamingKey === null,
      onDragStart: (event) => {
        // Dragging a selected item carries the whole selection; otherwise just this item.
        const selectedItemKeys = [...selectedElementSet].filter((selectedKey) => !selectedKey.startsWith("table:"));
        const keys = selectedElementSet.has(key) && selectedItemKeys.length > 1 ? selectedItemKeys : [key];
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", keys.join(","));
        setDragSource({ kind: "items", keys });
      },
      onDragEnd: () => {
        setDragSource(null);
        setDropTargetKey(null);
      },
    };
  }

  function getFolderDragProps(groupKey: string): HTMLAttributes<HTMLDivElement> {
    return {
      draggable: renamingKey === null,
      onDragStart: (event) => {
        event.stopPropagation();
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", groupKey);
        setDragSource({ kind: "group", key: groupKey });
      },
      onDragEnd: () => {
        setDragSource(null);
        setDropTargetKey(null);
      },
    };
  }

  function getDropProps(dropKey: string, targetPath: string[]): HTMLAttributes<HTMLElement> {
    return {
      onDragOver: (event) => {
        if (!dragSource) return;
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = "move";
        if (dropTargetKey !== dropKey) setDropTargetKey(dropKey);
      },
      onDragLeave: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null) && dropTargetKey === dropKey) {
          setDropTargetKey(null);
        }
      },
      onDrop: (event) => {
        if (!dragSource) return;
        event.preventDefault();
        event.stopPropagation();
        onMoveToGroup(dragSource, targetPath);
        setDragSource(null);
        setDropTargetKey(null);
      },
    };
  }
  const filteredLines = useMemo(
    () => lines.filter((line) => matchesFilter(line, normalizedSearch, visibilityFilter)),
    [lines, normalizedSearch, visibilityFilter],
  );
  const ungroupedLines = filteredLines.filter((line) => getItemGroupPath(line.groupId).length === 0);
  const elementTreeByArea = useMemo(() => {
    const bottomFieldIds = new Set(groupFieldsByPageArea(filteredFields, tableY).bottom.map((field) => field.id));
    const treeItems: ElementTreeItem[] = [
      ...filteredFields.map((field) => ({ ...field, label: getItemDisplayName(field), type: "field" as const, groupPath: getItemGroupPath(field.groupId) })),
      ...filteredLines
        .filter((line) => getItemGroupPath(line.groupId).length > 0)
        .map((line) => ({ ...line, label: getItemDisplayName(line), type: "line" as const, groupPath: getItemGroupPath(line.groupId) })),
    ];
    const isBottomItem = (item: ElementTreeItem) => (item.type === "field" ? bottomFieldIds.has(item.id) : item.y >= tableY);
    const tree = buildElementTree(treeItems);

    return {
      bottom: tree.filter((node) => isBottomItem(node.kind === "item" ? node.item : node.firstItem)),
      top: tree.filter((node) => !isBottomItem(node.kind === "item" ? node.item : node.firstItem)),
    };
  }, [filteredFields, filteredLines, tableY]);
  const fieldById = useMemo(() => new Map(fields.map((field) => [field.id, field])), [fields]);
  const lineById = useMemo(() => new Map(lines.map((line) => [line.id, line])), [lines]);
  const hiddenCount = fields.filter((field) => !field.visible).length + lines.filter((line) => !line.visible).length;
  const totalCount = fields.length + lines.length;
  const filterCounts: Record<ElementVisibilityFilter, number> = {
    all: totalCount,
    hidden: hiddenCount,
    visible: totalCount - hiddenCount,
  };
  const showTableRow = visibilityFilter !== "hidden" && (!normalizedSearch || "items table".includes(normalizedSearch));
  const hasResults = showTableRow || filteredFields.length > 0 || filteredLines.length > 0;
  const countTreeItems = (nodes: ElementTreeNode[]): number =>
    nodes.reduce((total, node) => total + (node.kind === "item" ? 1 : node.itemCount), 0);

  function toggleGroupCollapsed(groupKey: string) {
    setCollapsedGroupKeys((currentKeys) => {
      const nextKeys = new Set(currentKeys);

      if (nextKeys.has(groupKey)) {
        nextKeys.delete(groupKey);
      } else {
        nextKeys.add(groupKey);
      }

      return nextKeys;
    });
  }

  function collectTreeItems(node: ElementTreeNode): ElementTreeItem[] {
    return node.kind === "item" ? [node.item] : node.children.flatMap(collectTreeItems);
  }

  function findGroupNode(nodes: ElementTreeNode[], key: string): Extract<ElementTreeNode, { kind: "group" }> | null {
    for (const node of nodes) {
      if (node.kind !== "group") {
        continue;
      }

      if (node.key === key) {
        return node;
      }

      const childMatch = findGroupNode(node.children, key);

      if (childMatch) {
        return childMatch;
      }
    }

    return null;
  }

  function openItemContextMenu(event: MouseEvent<HTMLElement>, type: "field" | "line", id: string) {
    event.preventDefault();

    if (!selectedElementSet.has(getSelectedElementKey(type, id))) {
      onElementSelect(event, type, id);
    }

    setContextMenuTarget({ kind: "item", type, id, x: event.clientX, y: event.clientY });
  }

  function openGroupContextMenu(event: MouseEvent<HTMLElement>, key: string, items: ElementTreeItem[]) {
    event.preventDefault();

    if (!items.every((item) => selectedElementSet.has(getSelectedElementKey(item.type, item.id)))) {
      onGroupSelect(event, items);
    }

    setContextMenuTarget({ kind: "group", key, x: event.clientX, y: event.clientY });
  }

  /** Built on every render so the actions always use the latest selection. */
  function getContextMenu(): { title: string; actions: CustomizeReportContextMenuAction[] } | null {
    if (!contextMenuTarget) {
      return null;
    }

    if (contextMenuTarget.kind === "group") {
      const groupNode = findGroupNode([...elementTreeByArea.top, ...elementTreeByArea.bottom], contextMenuTarget.key);

      if (!groupNode) {
        return null;
      }

      const groupItems = collectTreeItems(groupNode);
      const isAnyVisible = groupItems.some((item) => (item.type === "field" ? fieldById.get(item.id)?.visible : lineById.get(item.id)?.visible));
      const isAllLocked = groupItems.every((item) => (item.type === "field" ? fieldById.get(item.id)?.locked : lineById.get(item.id)?.locked));

      return {
        title: `Group: ${groupNode.label}`,
        actions: [
          { icon: Pencil, label: "Rename group", onSelect: () => setRenamingKey(`group:${groupNode.key}`), shortcut: "F2" },
          { icon: Copy, label: "Duplicate group", onSelect: actions.onDuplicate },
          {
            icon: isAnyVisible ? EyeOff : Eye,
            label: isAnyVisible ? "Hide group" : "Show group",
            onSelect: () => actions.onSetSelectionVisibility(!isAnyVisible),
          },
          { icon: isAllLocked ? LockOpen : Lock, label: isAllLocked ? "Unlock group" : "Lock group", onSelect: actions.onToggleLock },
          { hasDividerBefore: true, icon: Ungroup, label: "Ungroup", onSelect: () => actions.onUngroupGroup(groupNode.key) },
          { hasDividerBefore: true, icon: Trash2, isDanger: true, label: "Delete group", onSelect: actions.onDeleteSelection },
        ],
      };
    }

    const { id, type } = contextMenuTarget;
    const item = type === "field" ? fieldById.get(id) : lineById.get(id);

    if (!item) {
      return null;
    }

    const hasMultipleSelected = selectedElementSet.size > 1 && selectedElementSet.has(getSelectedElementKey(type, id));

    return {
      title: hasMultipleSelected ? `${selectedElementSet.size} items selected` : getItemDisplayName(item),
      actions: [
        {
          icon: Pencil,
          isDisabled: hasMultipleSelected,
          label: "Rename",
          onSelect: () => setRenamingKey(`${type}:${id}`),
          shortcut: "F2",
        },
        { icon: Copy, label: "Duplicate", onSelect: actions.onDuplicate },
        {
          icon: item.visible ? EyeOff : Eye,
          label: item.visible ? "Hide" : "Show",
          onSelect: () =>
            hasMultipleSelected
              ? actions.onSetSelectionVisibility(!item.visible)
              : type === "field"
                ? onToggleFieldVisibility(id)
                : onToggleLineVisibility(id),
        },
        { icon: item.locked ? LockOpen : Lock, label: item.locked ? "Unlock" : "Lock", onSelect: actions.onToggleLock },
        { hasDividerBefore: true, icon: ArrowUpToLine, label: "Bring to front", onSelect: () => actions.onLayer("front") },
        { icon: ArrowDownToLine, label: "Send to back", onSelect: () => actions.onLayer("back") },
        ...(hasMultipleSelected
          ? [{ hasDividerBefore: true, icon: Group, label: "Group selection", onSelect: actions.onGroup }]
          : []),
        {
          hasDividerBefore: true,
          icon: Trash2,
          isDanger: true,
          label: hasMultipleSelected ? `Delete ${selectedElementSet.size} items` : "Delete",
          onSelect: () => (hasMultipleSelected ? actions.onDeleteSelection() : actions.onDeleteItem(type)),
        },
      ],
    };
  }

  function renderItemRow(type: "field" | "line", item: CustomizeReportField | CustomizeReportLine) {
    const rowKey = `${type}:${item.id}`;
    const fieldType = (item as CustomizeReportField).type;
    const icon = type === "line" ? Minus : fieldType === "image" ? ImageIcon : fieldType === "shape" ? Shapes : Type;

    return (
      <ElementRow
        dropHint={dropTargetKey === rowKey ? (getItemGroupPath(item.groupId).length > 0 ? "Move into this item's group" : "Move out of groups") : null}
        icon={icon}
        isLocked={Boolean(item.locked)}
        rowProps={{ ...getItemDragProps(type, item.id), ...getDropProps(rowKey, getItemGroupPath(item.groupId)) }}
        isRenaming={renamingKey === rowKey}
        isSelected={selectedElementSet.has(getSelectedElementKey(type, item.id))}
        isVisible={item.visible}
        key={item.id}
        label={getItemDisplayName(item)}
        onContextMenu={(event) => openItemContextMenu(event, type, item.id)}
        onRenameCancel={() => setRenamingKey(null)}
        onRenameCommit={(name) => {
          setRenamingKey(null);
          onRename(type, item.id, name);
        }}
        onRenameStart={() => setRenamingKey(rowKey)}
        onSelect={(event) => onElementSelect(event, type, item.id)}
        onToggleVisibility={() => (type === "field" ? onToggleFieldVisibility(item.id) : onToggleLineVisibility(item.id))}
      />
    );
  }

  function renderTreeNode(node: ElementTreeNode, depth: number): ReactNode {
    if (node.kind === "item") {
      const item = node.item.type === "field" ? fieldById.get(node.item.id) : lineById.get(node.item.id);

      return item ? (
        <div key={item.id} style={{ paddingLeft: depth * 14 }}>
          {renderItemRow(node.item.type, item)}
        </div>
      ) : null;
    }

    const isCollapsed = !normalizedSearch && collapsedGroupKeys.has(node.key);
    const groupItems = collectTreeItems(node);
    const isGroupSelected = groupItems.every((item) => selectedElementSet.has(getSelectedElementKey(item.type, item.id)));
    const groupRowKey = `group:${node.key}`;

    return (
      <div key={node.key} style={{ paddingLeft: depth * 14 }}>
        <GroupFolderRow
          dropHint={dropTargetKey === groupRowKey ? "Move into this group" : null}
          isCollapsed={isCollapsed}
          rowProps={{ ...getFolderDragProps(node.key), ...getDropProps(groupRowKey, getGroupPath(node.key)) }}
          isRenaming={renamingKey === groupRowKey}
          isSelected={isGroupSelected}
          itemCount={node.itemCount}
          label={node.label}
          onContextMenu={(event) => openGroupContextMenu(event, node.key, groupItems)}
          onRenameCancel={() => setRenamingKey(null)}
          onRenameCommit={(name) => {
            setRenamingKey(null);
            actions.onRenameGroup(node.key, name);
          }}
          onRenameStart={() => setRenamingKey(groupRowKey)}
          onSelect={(event) => onGroupSelect(event, groupItems)}
          onToggleCollapsed={() => toggleGroupCollapsed(node.key)}
        />
        {isCollapsed ? null : (
          <div className="ml-2 mt-1 space-y-1 border-l border-dashed border-slate-200 pl-1.5">
            {node.children.map((child) => renderTreeNode(child, 0))}
          </div>
        )}
      </div>
    );
  }

  const contextMenu = getContextMenu();

  if (!isOpen) {
    return (
      <aside className="flex items-start justify-center rounded-md border border-slate-200 bg-white p-2 shadow-sm">
        <button
          className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-orange-300 hover:text-orange-600"
          onClick={() => onOpenChange(true)}
          title="Show item list"
          type="button"
        >
          <PanelLeftOpen className="h-4 w-4" />
          <span className="sr-only">Show item list</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex h-[calc(100vh-12rem)] min-h-[32rem] flex-col xl:h-full xl:min-h-0 rounded-md border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-slate-800">Items on the page</p>
            <p className="text-[11px] text-slate-500">Listed top to bottom, as on the page. Click a folder for the whole group, or an item on its own. Drag onto a folder to group, double-click to rename, right-click for more.</p>
          </div>
          <button
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-orange-600"
            onClick={() => onOpenChange(false)}
            title="Hide item list"
            type="button"
          >
            <PanelLeftClose className="h-4 w-4" />
            <span className="sr-only">Hide item list</span>
          </button>
        </div>

        <label className="relative block">
          <span className="sr-only">Search items</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            className="h-8 w-full rounded-md border border-slate-200 bg-white pl-8 pr-7 text-xs text-slate-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search items..."
            type="text"
            value={searchText}
          />
          {searchText ? (
            <button
              className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:text-slate-700"
              onClick={() => setSearchText("")}
              title="Clear search"
              type="button"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </label>

        <div className="mt-2 grid grid-cols-3 gap-1 rounded-md bg-slate-100 p-0.5">
          {ElementVisibilityFilters.map((filter) => (
            <button
              aria-pressed={visibilityFilter === filter.value}
              className={`h-7 rounded text-[11px] font-semibold transition ${
                visibilityFilter === filter.value ? "bg-white text-orange-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
              key={filter.value}
              onClick={() => setVisibilityFilter(filter.value)}
              type="button"
            >
              {filter.label} ({filterCounts[filter.value]})
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {!hasResults ? (
          <p className="rounded-md border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            No items match your search.
          </p>
        ) : null}

        {elementTreeByArea.top.length > 0 ? (
          <ElementSection count={countTreeItems(elementTreeByArea.top)} dropProps={getDropProps("section:Top of page", [])} hint="Header and details above the table" isDropTarget={dropTargetKey === "section:Top of page"} title="Top of page">
            {elementTreeByArea.top.map((node) => renderTreeNode(node, 0))}
          </ElementSection>
        ) : null}

        {showTableRow ? (
          <ElementSection count={1} hint="Columns, rows and borders" title="Items table">
            <button
              className={`flex w-full items-center gap-2 rounded-md border px-2.5 py-2 text-left text-xs font-semibold transition ${
                isTableSelected
                  ? "border-orange-300 bg-orange-50 text-orange-700"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
              onClick={onTableSelect}
              type="button"
            >
              <Table2 className="h-4 w-4 shrink-0 text-slate-400" />
              Items Table
            </button>
          </ElementSection>
        ) : null}

        {elementTreeByArea.bottom.length > 0 ? (
          <ElementSection count={countTreeItems(elementTreeByArea.bottom)} dropProps={getDropProps("section:Below the table", [])} hint="Totals, notes, signatures and footer" isDropTarget={dropTargetKey === "section:Below the table"} title="Below the table">
            {elementTreeByArea.bottom.map((node) => renderTreeNode(node, 0))}
          </ElementSection>
        ) : null}

        {ungroupedLines.length > 0 ? (
          <ElementSection
            count={ungroupedLines.length}
            defaultOpen={Boolean(normalizedSearch)}
            dropProps={getDropProps("section:Lines", [])}
            hint="Dividers and borders you drew"
            isDropTarget={dropTargetKey === "section:Lines"}
            title="Lines"
          >
            {ungroupedLines.map((line) => renderItemRow("line", line))}
          </ElementSection>
        ) : null}
      </div>
      {contextMenu && contextMenuTarget ? (
        <CustomizeReportItemContextMenu
          actions={contextMenu.actions}
          onClose={() => setContextMenuTarget(null)}
          position={{ x: contextMenuTarget.x, y: contextMenuTarget.y }}
          title={contextMenu.title}
        />
      ) : null}
    </aside>
  );
}

/** The hidden built-in Purchase Request group is not a user group, so it is not shown as a folder. */
function getItemGroupPath(groupId?: string) {
  return groupId === PurchaseRequestDefaultGroupId ? [] : getGroupPath(groupId);
}

function InlineRenameInput({
  label,
  onCancel,
  onCommit,
}: {
  label: string;
  onCancel: () => void;
  onCommit: (name: string) => void;
}) {
  const [draftName, setDraftName] = useState(label);
  const isCancelledRef = useRef(false);

  return (
    <input
      aria-label={`Rename ${label}`}
      autoFocus
      className="h-6 w-full min-w-0 rounded border border-orange-300 bg-white px-1.5 text-xs font-semibold text-slate-800 outline-none ring-2 ring-orange-100"
      onBlur={() => {
        if (isCancelledRef.current) {
          return;
        }

        if (draftName.trim() !== label) {
          onCommit(draftName);
        } else {
          onCancel();
        }
      }}
      onChange={(event) => setDraftName(event.target.value)}
      onClick={(event) => event.stopPropagation()}
      onFocus={(event) => event.target.select()}
      onKeyDown={(event) => {
        // Keep designer shortcuts (Delete, arrows, Ctrl+Z) from acting on the page while typing a name.
        event.stopPropagation();

        if (event.key === "Enter") {
          event.currentTarget.blur();
        } else if (event.key === "Escape") {
          isCancelledRef.current = true;
          onCancel();
        }
      }}
      value={draftName}
    />
  );
}

type RenameableRowProps = {
  /** Shown while something is dragged over the row: what dropping here does. */
  dropHint?: string | null;
  /** Drag & drop handlers for the row. */
  rowProps?: HTMLAttributes<HTMLDivElement>;
  isRenaming: boolean;
  label: string;
  onContextMenu: (event: MouseEvent<HTMLElement>) => void;
  onRenameCancel: () => void;
  onRenameCommit: (name: string) => void;
  onRenameStart: () => void;
  onSelect: (event: MouseEvent<HTMLElement>) => void;
};

function handleRenameShortcut(event: KeyboardEvent<HTMLElement>, onRenameStart: () => void) {
  if (event.key === "F2") {
    event.preventDefault();
    event.stopPropagation();
    onRenameStart();
  }
}

function GroupFolderRow({
  dropHint,
  rowProps,
  isCollapsed,
  isRenaming,
  isSelected,
  itemCount,
  label,
  onContextMenu,
  onRenameCancel,
  onRenameCommit,
  onRenameStart,
  onSelect,
  onToggleCollapsed,
}: RenameableRowProps & {
  isCollapsed: boolean;
  isSelected: boolean;
  itemCount: number;
  onToggleCollapsed: () => void;
}) {
  const FolderIcon = isCollapsed ? Folder : FolderOpen;

  return (
    <div
      className={`flex w-full items-center overflow-hidden rounded-md border text-xs transition ${
        isSelected ? "border-orange-300 bg-orange-50 text-orange-700" : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
      } ${dropHint ? "ring-2 ring-orange-400" : ""} relative`}
      onContextMenu={onContextMenu}
      {...rowProps}
    >
      {dropHint ? <DropHintBadge hint={dropHint} /> : null}
      <button
        aria-expanded={!isCollapsed}
        className="flex h-8 w-7 shrink-0 items-center justify-center text-slate-400 hover:text-slate-700"
        onClick={onToggleCollapsed}
        title={isCollapsed ? "Show items in group" : "Hide items in group"}
        type="button"
      >
        <ChevronDown className={`h-3.5 w-3.5 transition ${isCollapsed ? "-rotate-90" : ""}`} />
      </button>
      {isRenaming ? (
        <span className="flex min-w-0 flex-1 items-center gap-2 py-1 pr-2.5">
          <FolderIcon className="h-4 w-4 shrink-0 text-orange-500" />
          <InlineRenameInput label={label} onCancel={onRenameCancel} onCommit={onRenameCommit} />
        </span>
      ) : (
        <button
          className="flex min-w-0 flex-1 items-center gap-2 py-2 pr-2.5 text-left font-semibold"
          onClick={onSelect}
          onDoubleClick={onRenameStart}
          onKeyDown={(event) => handleRenameShortcut(event, onRenameStart)}
          title={`${label} (double-click to rename, right-click for more)`}
          type="button"
        >
          <FolderIcon className={`h-4 w-4 shrink-0 ${isSelected ? "text-orange-500" : "text-amber-500"}`} />
          <span className="block truncate">{label}</span>
          <span className="ml-auto shrink-0 rounded-full bg-white px-1.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
            {itemCount}
          </span>
        </button>
      )}
    </div>
  );
}

function ElementSection({
  children,
  count,
  defaultOpen = true,
  dropProps,
  hint,
  isDropTarget = false,
  title,
}: {
  children: ReactNode;
  count: number;
  defaultOpen?: boolean;
  /** Dropping on the section (outside any row) takes items out of their groups. */
  dropProps?: HTMLAttributes<HTMLElement>;
  hint?: string;
  isDropTarget?: boolean;
  title: string;
}) {
  return (
    <details
      className={`group mb-3 rounded-md ${isDropTarget ? "bg-orange-50/60 ring-2 ring-orange-300 ring-offset-2" : ""}`}
      open={defaultOpen}
      {...dropProps}
    >
      <summary className="mb-1.5 flex cursor-pointer list-none items-center gap-1 text-[11px] font-bold uppercase text-slate-500 hover:text-slate-800">
        <ChevronDown className="h-3.5 w-3.5 -rotate-90 transition group-open:rotate-0" />
        {title}
        <span className="ml-auto rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-500">{count}</span>
      </summary>
      {hint ? <p className="-mt-1 mb-1.5 pl-[18px] text-[10px] text-slate-400">{hint}</p> : null}
      <div className="space-y-1">{children}</div>
    </details>
  );
}

function ElementRow({
  dropHint,
  rowProps,
  icon: Icon,
  isLocked,
  isRenaming,
  isSelected,
  isVisible,
  label,
  onContextMenu,
  onRenameCancel,
  onRenameCommit,
  onRenameStart,
  onSelect,
  onToggleVisibility,
}: RenameableRowProps & {
  icon: typeof Type;
  isLocked: boolean;
  isSelected: boolean;
  isVisible: boolean;
  onToggleVisibility: () => void;
}) {
  const visibilityLabel = isVisible ? `Hide ${label}` : `Show ${label}`;

  return (
    <div
      className={`flex w-full items-center overflow-hidden rounded-md border text-xs transition ${
        isSelected
          ? "border-orange-300 bg-orange-50 text-orange-700"
          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
      } ${dropHint ? "ring-2 ring-orange-400" : ""} relative`}
      onContextMenu={onContextMenu}
      {...rowProps}
    >
      {dropHint ? <DropHintBadge hint={dropHint} /> : null}
      {isRenaming ? (
        <span className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-1">
          <Icon className="h-4 w-4 shrink-0 text-orange-500" />
          <InlineRenameInput label={label} onCancel={onRenameCancel} onCommit={onRenameCommit} />
        </span>
      ) : (
        <button
          className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-left font-semibold"
          onClick={onSelect}
          onDoubleClick={onRenameStart}
          onKeyDown={(event) => handleRenameShortcut(event, onRenameStart)}
          title={`${label} (double-click to rename, right-click for more)`}
          type="button"
        >
          <Icon className={`h-4 w-4 shrink-0 ${isSelected ? "text-orange-500" : "text-slate-400"}`} />
          <span className={`block truncate ${isVisible ? "" : "text-slate-400 line-through"}`}>{label}</span>
          {isLocked ? <Lock className="h-3 w-3 shrink-0 text-slate-400" /> : null}
        </button>
      )}
      <button
        className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400 transition hover:bg-slate-100 hover:text-orange-600"
        onClick={onToggleVisibility}
        title={visibilityLabel}
        type="button"
      >
        {isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        <span className="sr-only">{visibilityLabel}</span>
      </button>
    </div>
  );
}

function DropHintBadge({ hint }: { hint: string }) {
  return (
    <span className="pointer-events-none absolute right-9 top-1/2 z-10 -translate-y-1/2 whitespace-nowrap rounded bg-orange-500 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
      {hint}
    </span>
  );
}
