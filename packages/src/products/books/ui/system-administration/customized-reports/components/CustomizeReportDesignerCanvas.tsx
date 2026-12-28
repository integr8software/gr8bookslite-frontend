import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { DefaultFieldColor, DefaultFontFamily, MaxZoom, MinZoom, ZoomStep } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import type { AlignmentGuide, CanvasSelectionRect, SelectedElementKey } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportDesignerTypes";
import type { CustomizeReportField, CustomizeReportLine, CustomizeReportMarginSetup, CustomizeReportPageSetup, CustomizeReportTableColumn, CustomizeReportTableColumnKey, CustomizeReportTableSetup } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { formatCurrency, getFieldPreviewValue, createFieldShapeSvg, getMeasurementGuides, getReportEndSectionPreviewOffset, getSelectedElementKey, getTableBorderSetup, getTableBounds, getTopLevelGroupId, normalizeCustomizeReportValue, parseSelectedElementKey } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";
import { ArrowDownToLine, ArrowUpToLine, Copy, EyeOff, Group, Lock, LockOpen, LogIn, Trash2, Ungroup } from "lucide-react";
import {
  type CustomizeReportContextMenuAction,
  CustomizeReportItemContextMenu,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportItemContextMenu";
import { PurchaseRequestDefaultGroupId } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import { createCustomizeReportCodeDataUrl } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportCodeUtils";

type ResizeHandle = "nw" | "ne" | "sw" | "se";

type SelectionBox = { x: number; y: number; width: number; height: number };

/** Right-click menu actions on the page; they run on the current selection. */
export type CustomizeReportCanvasActions = {
  onDeleteItem: (type: "field" | "line") => void;
  onDeleteSelection: () => void;
  onDuplicate: () => void;
  onGroup: () => void;
  onLayer: (action: "front" | "back") => void;
  onSetSelectionVisibility: (visible: boolean) => void;
  onToggleLock: () => void;
  onUngroupSelection: () => void;
};

type CustomizeReportDesignerCanvasProps = {
  actions: CustomizeReportCanvasActions;
  alignmentGuides: AlignmentGuide[];
  canvasScrollRef: RefObject<HTMLDivElement | null>;
  canvasSelectionRect: CanvasSelectionRect | null;
  fields: CustomizeReportField[];
  gridSize: number;
  lines: CustomizeReportLine[];
  marginSetup: CustomizeReportMarginSetup;
  pageSetup: CustomizeReportPageSetup;
  reportData: Record<string, unknown>;
  isPurchaseRequestReport: boolean;
  selectedElementSet: Set<SelectedElementKey>;
  selectedElementType: "field" | "line" | "table";
  selectedFieldId: string;
  snapToGrid: boolean;
  tableSetup: CustomizeReportTableSetup;
  zoom: number;
  onZoomChange: (updater: (currentZoom: number) => number) => void;
  onCanvasPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onCanvasPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onCanvasPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onElementSelect: (event: MouseEvent<HTMLElement>, type: "field" | "line" | "table", id: string) => void;
  onLogoFileDrop: (file: File, fieldId: string) => void;
  onFieldInlineEditStart: (field: CustomizeReportField) => void;
  onFieldInlineTextChange: (fieldId: string, value: string) => void;
  onTableColumnChange: (columnKey: CustomizeReportTableColumnKey, updater: (column: CustomizeReportTableColumn) => CustomizeReportTableColumn) => void;
  onFieldPointerDown: (event: PointerEvent<HTMLDivElement>, field: CustomizeReportField) => void;
  onLinePointerDown: (event: PointerEvent<HTMLButtonElement>, line: CustomizeReportLine) => void;
  onPointerMove: (event: PointerEvent<HTMLButtonElement | HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLButtonElement | HTMLDivElement>) => void;
  onResizePointerDown: (event: PointerEvent<HTMLDivElement>, field: CustomizeReportField, resizeHandle: ResizeHandle) => void;
  onTablePointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  /** Double-click on a grouped item: selects just that item. Returns false when it was already the only selection. */
  onEnterGroup: (type: "field" | "line", id: string) => boolean;
  /** Moves/scales the selection box (raw layout coordinates). */
  onResizeSelection: (bounds: SelectionBox) => void;
};

export function CustomizeReportDesignerCanvas({
  actions, onEnterGroup, onResizeSelection,
  alignmentGuides, canvasScrollRef, canvasSelectionRect, fields, gridSize, lines, marginSetup,
  onCanvasPointerDown, onCanvasPointerMove, onCanvasPointerUp, onElementSelect, onLogoFileDrop,
  onFieldInlineEditStart, onFieldInlineTextChange, onFieldPointerDown, onLinePointerDown,
  onPointerMove, onPointerUp, onResizePointerDown, onTableColumnChange, onTablePointerDown,
  onZoomChange, pageSetup, reportData, isPurchaseRequestReport, selectedElementSet,
  selectedElementType, selectedFieldId, snapToGrid, tableSetup, zoom,
}: CustomizeReportDesignerCanvasProps) {
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [editingTableColumnKey, setEditingTableColumnKey] = useState<CustomizeReportTableColumnKey | null>(null);
  const endSectionPreviewOffset = getReportEndSectionPreviewOffset(fields, lines, tableSetup);
  const [hoveredGroupId, setHoveredGroupId] = useState<string | null>(null);
  const hoveredGroupBounds = useMemo(() => {
    if (!hoveredGroupId) {
      return null;
    }

    const memberBounds = [
      ...fields
        .filter((field) => field.visible && getHoverGroupId(field.groupId) === hoveredGroupId)
        .map((field) => ({
          x: field.x,
          y: field.y + (field.atEndOfReport ? endSectionPreviewOffset : 0),
          width: field.width,
          height: field.height,
        })),
      ...lines
        .filter((line) => line.visible && getHoverGroupId(line.groupId) === hoveredGroupId)
        .map((line) => ({
          x: line.x,
          y: line.y + (line.atEndOfReport ? endSectionPreviewOffset : 0),
          width: line.orientation === "horizontal" ? line.length : line.thickness,
          height: line.orientation === "horizontal" ? line.thickness : line.length,
        })),
    ];

    if (memberBounds.length === 0) {
      return null;
    }

    const x = Math.min(...memberBounds.map((bounds) => bounds.x));
    const y = Math.min(...memberBounds.map((bounds) => bounds.y));

    return {
      x,
      y,
      width: Math.max(...memberBounds.map((bounds) => bounds.x + bounds.width)) - x,
      height: Math.max(...memberBounds.map((bounds) => bounds.y + bounds.height)) - y,
    };
  }, [endSectionPreviewOffset, fields, hoveredGroupId, lines]);
  const [hoveredElementKey, setHoveredElementKey] = useState<SelectedElementKey | null>(null);
  const [isAltPressed, setIsAltPressed] = useState(false);
  const [contextMenuTarget, setContextMenuTarget] = useState<{ type: "field" | "line"; id: string; x: number; y: number } | null>(null);
  const [selectionResize, setSelectionResize] = useState<{
    handle: ResizeHandle;
    pointerId: number;
    startX: number;
    startY: number;
    startBox: SelectionBox;
    box: SelectionBox;
  } | null>(null);

  /** Where an item is drawn on the page (end-of-report items are shown below the table). */
  function getDisplayBounds(key: SelectedElementKey) {
    const { type, id } = parseSelectedElementKey(key);

    if (type === "field") {
      const field = fields.find((item) => item.id === id);
      return field?.visible
        ? { x: field.x, y: field.y + (field.atEndOfReport ? endSectionPreviewOffset : 0), width: field.width, height: field.height, offset: field.atEndOfReport ? endSectionPreviewOffset : 0 }
        : null;
    }

    if (type === "line") {
      const line = lines.find((item) => item.id === id);
      return line?.visible
        ? {
            x: line.x,
            y: line.y + (line.atEndOfReport ? endSectionPreviewOffset : 0),
            width: line.orientation === "horizontal" ? line.length : line.thickness,
            height: line.orientation === "horizontal" ? line.thickness : line.length,
            offset: line.atEndOfReport ? endSectionPreviewOffset : 0,
          }
        : null;
    }

    return { ...getTableBounds(tableSetup, isPurchaseRequestReport), offset: 0 };
  }

  const selectionDisplay = useMemo(() => {
    const boxes = [...selectedElementSet].map(getDisplayBounds).filter((box): box is NonNullable<typeof box> => Boolean(box));

    if (boxes.length === 0) {
      return null;
    }

    const x = Math.min(...boxes.map((box) => box.x));
    const y = Math.min(...boxes.map((box) => box.y));

    return {
      box: {
        x,
        y,
        width: Math.max(...boxes.map((box) => box.x + box.width)) - x,
        height: Math.max(...boxes.map((box) => box.y + box.height)) - y,
      },
      count: boxes.length,
      // Resizing converts back to layout coordinates, which only works when every item shares the same preview offset.
      offset: boxes.every((box) => box.offset === boxes[0].offset) ? boxes[0].offset : null,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- getDisplayBounds reads the same inputs listed here.
  }, [endSectionPreviewOffset, fields, isPurchaseRequestReport, lines, selectedElementSet, tableSetup]);

  const measurementGuides = useMemo(() => {
    if (!isAltPressed || !selectionDisplay || !hoveredElementKey || selectedElementSet.has(hoveredElementKey)) {
      return [];
    }

    const target = getDisplayBounds(hoveredElementKey);
    return target ? getMeasurementGuides(selectionDisplay.box, target) : [];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- getDisplayBounds reads fields/lines/tableSetup via selectionDisplay deps.
  }, [hoveredElementKey, isAltPressed, selectedElementSet, selectionDisplay]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Alt") {
        event.preventDefault();
        setIsAltPressed(true);
      }
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (event.key === "Alt") {
        // Stops the browser menu bar from taking focus when Alt is released.
        event.preventDefault();
        setIsAltPressed(false);
      }
    }

    function handleBlur() {
      setIsAltPressed(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  function handleSelectionResizePointerDown(event: PointerEvent<HTMLDivElement>, handle: ResizeHandle) {
    if (!selectionDisplay) {
      return;
    }

    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setSelectionResize({
      handle,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startBox: selectionDisplay.box,
      box: selectionDisplay.box,
    });
  }

  function handleSelectionResizePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!selectionResize) {
      return;
    }

    const scale = zoom / 100;
    const deltaX = (event.clientX - selectionResize.startX) / scale;
    const deltaY = (event.clientY - selectionResize.startY) / scale;
    const { handle, startBox } = selectionResize;
    const right = startBox.x + startBox.width;
    const bottom = startBox.y + startBox.height;
    let width = Math.max(8, startBox.width + (handle.includes("e") ? deltaX : -deltaX));
    let height = Math.max(8, startBox.height + (handle.includes("s") ? deltaY : -deltaY));

    if (event.shiftKey) {
      // Shift keeps the proportions, following whichever side moved more.
      const ratio = startBox.width / Math.max(1, startBox.height);
      if (width / startBox.width > height / startBox.height) {
        height = width / ratio;
      } else {
        width = height * ratio;
      }
    }

    setSelectionResize({
      ...selectionResize,
      box: {
        x: Math.round(handle.includes("w") ? right - width : startBox.x),
        y: Math.round(handle.includes("n") ? bottom - height : startBox.y),
        width: Math.round(width),
        height: Math.round(height),
      },
    });
  }

  function handleSelectionResizePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!selectionResize) {
      return;
    }

    event.currentTarget.releasePointerCapture(selectionResize.pointerId);
    const { box, startBox } = selectionResize;
    setSelectionResize(null);

    if (selectionDisplay?.offset === null || selectionDisplay === null) {
      return;
    }

    if (box.x !== startBox.x || box.y !== startBox.y || box.width !== startBox.width || box.height !== startBox.height) {
      onResizeSelection({ ...box, y: box.y - selectionDisplay.offset });
    }
  }

  function getCanvasContextMenu(): { title: string; actions: CustomizeReportContextMenuAction[] } | null {
    if (!contextMenuTarget) {
      return null;
    }

    const { id, type } = contextMenuTarget;
    const item = type === "field" ? fields.find((field) => field.id === id) : lines.find((line) => line.id === id);

    if (!item) {
      return null;
    }

    const selectedCount = selectedElementSet.size;
    const hasMultipleSelected = selectedCount > 1;
    const isGrouped = Boolean(getHoverGroupId(item.groupId));
    const isAnySelectedGrouped = [...selectedElementSet].some((key) => {
      const { type: keyType, id: keyId } = parseSelectedElementKey(key);
      const selectedItem = keyType === "field" ? fields.find((field) => field.id === keyId) : keyType === "line" ? lines.find((line) => line.id === keyId) : undefined;
      return Boolean(getHoverGroupId(selectedItem?.groupId));
    });

    return {
      title: hasMultipleSelected ? `${selectedCount} items selected` : item.displayName?.trim() || item.label,
      actions: [
        ...(isGrouped && hasMultipleSelected
          ? [{ icon: LogIn, label: "Select only this item", onSelect: () => onEnterGroup(type, id), shortcut: "Dbl-click" }]
          : []),
        { icon: Copy, label: "Duplicate", onSelect: actions.onDuplicate },
        { icon: EyeOff, label: "Hide", onSelect: () => actions.onSetSelectionVisibility(false) },
        { icon: item.locked ? LockOpen : Lock, label: item.locked ? "Unlock" : "Lock", onSelect: actions.onToggleLock },
        { hasDividerBefore: true, icon: ArrowUpToLine, label: "Bring to front", onSelect: () => actions.onLayer("front") },
        { icon: ArrowDownToLine, label: "Send to back", onSelect: () => actions.onLayer("back") },
        ...(hasMultipleSelected ? [{ hasDividerBefore: true, icon: Group, label: "Group selection", onSelect: actions.onGroup }] : []),
        ...(isAnySelectedGrouped
          ? [{ hasDividerBefore: !hasMultipleSelected, icon: Ungroup, label: "Ungroup", onSelect: actions.onUngroupSelection }]
          : []),
        {
          hasDividerBefore: true,
          icon: Trash2,
          isDanger: true,
          label: hasMultipleSelected ? `Delete ${selectedCount} items` : "Delete",
          onSelect: () => (hasMultipleSelected ? actions.onDeleteSelection() : actions.onDeleteItem(type)),
        },
      ],
    };
  }

  const canvasContextMenu = getCanvasContextMenu();
  const shownSelectionBox = selectionResize?.box ?? selectionDisplay?.box ?? null;

  useEffect(() => {
    const scrollElement = canvasScrollRef.current;

    if (!scrollElement) {
      return;
    }

    const scrollContainer = scrollElement;

    function handleWheel(event: WheelEvent) {
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      const canvasRect = scrollContainer.getBoundingClientRect();
      const pointerX = event.clientX - canvasRect.left;
      const pointerY = event.clientY - canvasRect.top;

      onZoomChange((currentZoom) => {
        const nextZoom = Math.min(Math.max(currentZoom + (event.deltaY < 0 ? ZoomStep : -ZoomStep), MinZoom), MaxZoom);

        if (nextZoom === currentZoom) {
          return currentZoom;
        }

        const currentScale = currentZoom / 100;
        const nextScale = nextZoom / 100;
        const contentX = (scrollContainer.scrollLeft + pointerX) / currentScale;
        const contentY = (scrollContainer.scrollTop + pointerY) / currentScale;

        window.requestAnimationFrame(() => {
          scrollContainer.scrollLeft = contentX * nextScale - pointerX;
          scrollContainer.scrollTop = contentY * nextScale - pointerY;
        });

        return nextZoom;
      });
    }

    scrollContainer.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      scrollContainer.removeEventListener("wheel", handleWheel);
    };
  }, [canvasScrollRef, onZoomChange]);

  return (
    <div
      className="h-[calc(100vh-15rem)] min-h-[32rem] cursor-default xl:h-auto xl:min-h-0 xl:flex-1 overflow-auto overscroll-contain rounded-md border border-slate-200 bg-slate-200 p-4 shadow-sm"
      onPointerCancel={onCanvasPointerUp}
      onPointerDown={onCanvasPointerDown}
      onPointerMove={onCanvasPointerMove}
      onPointerUp={onCanvasPointerUp}
      ref={canvasScrollRef}
      title="Drag empty canvas to select elements. Hold Ctrl and scroll to zoom."
    >
      <div
        className="relative mx-auto"
        style={{
          width: pageSetup.width * (zoom / 100),
          height: pageSetup.height * (zoom / 100),
        }}
      >
        <div
          data-customize-report-page="true"
          className="absolute left-0 top-0 origin-top-left overflow-hidden bg-white shadow-lg"
          onPointerLeave={() => {
            setHoveredGroupId(null);
            setHoveredElementKey(null);
          }}
          onContextMenu={(event) => {
            event.preventDefault();
            const element = (event.target as HTMLElement).closest<HTMLElement>("[data-element-key]");
            const elementKey = element?.dataset.elementKey as SelectedElementKey | undefined;

            if (!elementKey) {
              return;
            }

            const { type, id } = parseSelectedElementKey(elementKey);

            if (type === "field" || type === "line") {
              setContextMenuTarget({ type, id, x: event.clientX, y: event.clientY });
            }
          }}
          onPointerOver={(event) => {
            const groupElement = (event.target as HTMLElement).closest<HTMLElement>("[data-report-element]");
            const keyElement = (event.target as HTMLElement).closest<HTMLElement>("[data-element-key]");
            setHoveredGroupId(groupElement?.dataset.groupId ?? null);
            setHoveredElementKey((keyElement?.dataset.elementKey as SelectedElementKey | undefined) ?? null);
          }}
          style={{
            width: pageSetup.width,
            height: pageSetup.height,
            transform: `scale(${zoom / 100})`,
            backgroundImage: snapToGrid
              ? "linear-gradient(to right, rgba(148, 163, 184, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.22) 1px, transparent 1px)"
              : undefined,
            backgroundSize: snapToGrid ? `${gridSize}px ${gridSize}px` : undefined,
          }}
        >
          {marginSetup.visible ? (
            <div
              className="pointer-events-none absolute border border-dashed border-red-400/80 bg-red-50/10"
              style={{
                left: marginSetup.left,
                top: marginSetup.top,
                width: pageSetup.width - marginSetup.left - marginSetup.right,
                height: pageSetup.height - marginSetup.top - marginSetup.bottom,
                zIndex: 0,
              }}
            />
          ) : null}
          {pageSetup.showSectionGuides ? <HeaderFooterGuides pageSetup={pageSetup} /> : null}

          <ReportItemsPreview
            editingColumnKey={editingTableColumnKey}
            onElementSelect={onElementSelect}
            onHeaderEditEnd={() => setEditingTableColumnKey(null)}
            onHeaderEditStart={setEditingTableColumnKey}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onTableColumnChange={onTableColumnChange}
            onTablePointerDown={onTablePointerDown}
            isPurchaseRequestReport={isPurchaseRequestReport}
            selectedElementSet={selectedElementSet}
            tableSetup={tableSetup}
            reportData={reportData}
          />
          {fields.some((field) => field.id === "apv-standard-logo") ? (
            <AccountsPayableVoucherPostTablePreview tableSetup={tableSetup} reportData={reportData} />
          ) : null}
          {canvasSelectionRect ? <SelectionMarquee selectionRect={canvasSelectionRect} /> : null}
          <AlignmentGuides guides={alignmentGuides} />
          <AlignmentGuides guides={measurementGuides} />
          {shownSelectionBox && (selectionDisplay?.count ?? 0) > 1 ? (
            <div
              className={`pointer-events-none absolute z-40 border ${selectionResize ? "border-dashed border-orange-500 bg-orange-100/20" : "border-orange-400"}`}
              style={{ left: shownSelectionBox.x, top: shownSelectionBox.y, width: shownSelectionBox.width, height: shownSelectionBox.height }}
            >
              {selectionDisplay?.offset !== null
                ? (["nw", "ne", "sw", "se"] as const).map((handle) => (
                    <div
                      className={`pointer-events-auto absolute h-3 w-3 rounded-sm border border-orange-500 bg-white shadow-sm ${
                        handle.includes("n") ? "-top-1.5" : "-bottom-1.5"
                      } ${handle.includes("w") ? "-left-1.5" : "-right-1.5"} ${
                        handle === "nw" || handle === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize"
                      }`}
                      data-report-element="true"
                      key={handle}
                      onPointerCancel={handleSelectionResizePointerUp}
                      onPointerDown={(event) => handleSelectionResizePointerDown(event, handle)}
                      onPointerMove={handleSelectionResizePointerMove}
                      onPointerUp={handleSelectionResizePointerUp}
                      title="Drag to resize the selection (hold Shift to keep proportions)"
                    />
                  ))
                : null}
              {selectionResize ? (
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-orange-500 px-1 text-[9px] font-semibold leading-4 text-white">
                  {selectionResize.box.width} × {selectionResize.box.height}
                </span>
              ) : null}
            </div>
          ) : null}
          {hoveredGroupBounds ? (
            <div
              className="pointer-events-none absolute z-30 rounded-sm border-2 border-sky-500"
              style={{
                left: hoveredGroupBounds.x - 3,
                top: hoveredGroupBounds.y - 3,
                width: hoveredGroupBounds.width + 6,
                height: hoveredGroupBounds.height + 6,
              }}
            >
              <span className="absolute -top-4 left-0 rounded-sm bg-sky-500 px-1 text-[9px] font-semibold leading-4 text-white">Group</span>
            </div>
          ) : null}

          {lines
            .filter((line) => line.visible)
            .map((line) => (
              <ReportLineElement
                key={line.id}
                line={line}
                previewOffset={line.atEndOfReport ? endSectionPreviewOffset : 0}
                onElementSelect={onElementSelect}
                onEnterGroup={() => onEnterGroup("line", line.id)}
                onLinePointerDown={onLinePointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                selectedElementSet={selectedElementSet}
              />
            ))}

          {fields
            .filter((field) => field.visible)
            .map((field) => (
              <ReportFieldElement
                key={field.id}
                field={field}
                previewOffset={field.atEndOfReport ? endSectionPreviewOffset : 0}
                isEditing={editingFieldId === field.id}
                onElementSelect={onElementSelect}
                onLogoFileDrop={onLogoFileDrop}
                onFieldInlineEditEnd={() => setEditingFieldId(null)}
                onFieldInlineEditStart={(targetField) => {
                  // First double-click on a grouped item enters the group (selects just it); the next one edits text.
                  if (onEnterGroup("field", targetField.id)) {
                    return;
                  }

                  if (targetField.locked || targetField.type === "image" || targetField.type === "shape") {
                    return;
                  }

                  onFieldInlineEditStart(targetField);
                  setEditingFieldId(targetField.id);
                }}
                onFieldInlineTextChange={onFieldInlineTextChange}
                onFieldPointerDown={onFieldPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onResizePointerDown={onResizePointerDown}
                reportData={reportData}
                selectedElementSet={selectedElementSet}
                selectedElementType={selectedElementType}
                selectedFieldId={selectedFieldId}
              />
            ))}
        </div>
      </div>
      {canvasContextMenu && contextMenuTarget ? (
        <CustomizeReportItemContextMenu
          actions={canvasContextMenu.actions}
          onClose={() => setContextMenuTarget(null)}
          position={{ x: contextMenuTarget.x, y: contextMenuTarget.y }}
          title={canvasContextMenu.title}
        />
      ) : null}
    </div>
  );
}

function HeaderFooterGuides({ pageSetup }: { pageSetup: CustomizeReportPageSetup }) {
  const headerHeight = pageSetup.headerHeight ?? 104;
  const footerHeight = pageSetup.footerHeight ?? 96;

  return (
    <>
      <div
        className="pointer-events-none absolute left-0 top-0 border-b border-dashed border-sky-400/80 bg-sky-50/25"
        style={{
          width: pageSetup.width,
          height: headerHeight,
          zIndex: 0,
        }}
      >
        <span className="absolute right-2 top-1 rounded-sm bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-sky-600">
          Header
        </span>
      </div>
      <div
        className="pointer-events-none absolute bottom-0 left-0 border-t border-dashed border-emerald-400/80 bg-emerald-50/25"
        style={{
          width: pageSetup.width,
          height: footerHeight,
          zIndex: 0,
        }}
      >
        <span className="absolute right-2 top-1 rounded-sm bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-emerald-600">
          Footer
        </span>
      </div>
    </>
  );
}

function SelectionMarquee({ selectionRect }: { selectionRect: CanvasSelectionRect }) {
  return (
    <div
      className="pointer-events-none absolute z-50 border border-orange-500 bg-orange-300/20"
      style={{
        left: selectionRect.x,
        top: selectionRect.y,
        width: selectionRect.width,
        height: selectionRect.height,
      }}
    />
  );
}

function AccountsPayableVoucherPostTablePreview({
  tableSetup,
  reportData,
}: {
  tableSetup: CustomizeReportTableSetup;
  reportData: Record<string, unknown>;
}) {
  const top = tableSetup.y + tableSetup.rowHeight * (tableSetup.previewRows + (tableSetup.showHeader ? 1 : 0)) + 5;
  const totals = [
    ["Gross Amount", "totalGrossWithCurrency"],
    ["Net of VAT", "totalNetWithCurrency"],
    ["VAT Amount", "totalVatWithCurrency"],
    ["Less: EWT", "totalEwtWithCurrency"],
    ["Total Amount", "totalAmountWithCurrency"],
  ] as const;
  const accountingEntries = Array.isArray(reportData.accountingEntries) ? reportData.accountingEntries.slice(0, 2) : [];

  return (
    <div
      className="pointer-events-none absolute text-[9px] text-slate-800"
      style={{ left: tableSetup.x, top, width: tableSetup.width, zIndex: 1 }}
    >
      <div className="mb-3 flex items-start justify-between gap-5">
        <div className="w-[55%] px-1 py-3 leading-5">
          <strong>Amount in Words:</strong>
          <div>{String(reportData.amountInWords ?? "")}</div>
        </div>
        <table className="w-[40%] border-collapse border border-slate-300">
          <tbody>
            {totals.map(([label, key], index) => (
              <tr key={key} className={index === totals.length - 1 ? "bg-[#e9f3fc] font-bold text-[#12305f]" : ""}>
                <td className="border-b border-slate-300 px-2 py-1">{label}</td>
                <td className="border-b border-slate-300 px-2 py-1 text-right">{String(reportData[key] ?? "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-[#e9f3fc] px-2 py-2 font-bold">ACCOUNTING ENTRIES</div>
      <table className="w-full table-fixed border-collapse text-[8px]">
        <thead className="bg-[#f2f7fc]">
          <tr>
            {[["#", "4%"], ["Account Code", "14%"], ["Account Name", "25%"], ["Debit", "13%"], ["Credit", "13%"], ["Project", "17%"], ["Cost Center", "14%"]].map(([heading, width]) => (
              <th key={heading} className="border border-slate-300 px-1 py-2 text-left" style={{ width }}>{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.max(2, accountingEntries.length) }, (_, index) => {
            const entry = accountingEntries[index] as Record<string, unknown> | undefined;
            return (
              <tr key={index}>
                {["lineNo", "accountCode", "accountTitle", "debit", "credit", "projectName", "costCenter"].map((key) => (
                  <td key={key} className="h-7 border border-slate-300 px-1">{String(entry?.[key] ?? "")}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ReportItemsPreview({
  editingColumnKey,
  onElementSelect,
  onHeaderEditEnd,
  onHeaderEditStart,
  onPointerMove,
  onPointerUp,
  onTableColumnChange,
  onTablePointerDown,
  isPurchaseRequestReport,
  selectedElementSet,
  tableSetup,
  reportData,
}: {
  editingColumnKey: CustomizeReportTableColumnKey | null;
  onElementSelect: (event: MouseEvent<HTMLElement>, type: "field" | "line" | "table", id: string) => void;
  onHeaderEditEnd: () => void;
  onHeaderEditStart: (columnKey: CustomizeReportTableColumnKey) => void;
  onPointerMove: (event: PointerEvent<HTMLButtonElement | HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLButtonElement | HTMLDivElement>) => void;
  onTableColumnChange: (
    columnKey: CustomizeReportTableColumnKey,
    updater: (column: CustomizeReportTableColumn) => CustomizeReportTableColumn,
  ) => void;
  onTablePointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  isPurchaseRequestReport: boolean;
  selectedElementSet: Set<SelectedElementKey>;
  tableSetup: CustomizeReportTableSetup;
  reportData: Record<string, unknown>;
}) {
  const visibleColumns = tableSetup.columns.filter((column) => column.visible);
  const isSelected = selectedElementSet.has(getSelectedElementKey("table", "items-table"));
  const reportItems = Array.isArray(reportData.items) ? reportData.items : [];
  const previewRows = Array.from({ length: tableSetup.previewRows }, (_, index) => reportItems[index] ?? null);
  const borderSetup = getTableBorderSetup(tableSetup);
  const visibleRowCount = previewRows.length + (tableSetup.showHeader ? 1 : 0) + (isPurchaseRequestReport || tableSetup.footerRow ? 1 : 0);
  const summaryColumns = new Set(["lineNo", "itemCode", "description", "uom", "qty"]);
  const summaryPrefixCount = visibleColumns.filter((column) => summaryColumns.has(column.key)).length;
  const summaryColumnsAfterPrefix = visibleColumns.filter((column) => !summaryColumns.has(column.key));

  return (
    <div
      data-element-key="table:items-table"
      data-report-element="true"
      className={`absolute overflow-hidden rounded-sm border border-transparent outline-none transition ${
        isSelected ? "bg-orange-50/60 ring-2 ring-orange-300" : "hover:bg-sky-50/50 hover:ring-2 hover:ring-sky-200"
      }`}
      onClick={(event) => {
        // Mouse clicks are already selected on pointer down; selecting again here would undo a Ctrl/Shift toggle.
        if (event.detail === 0) onElementSelect(event, "table", "items-table");
      }}
      onPointerCancel={onPointerUp}
      onPointerDown={onTablePointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      role="button"
      style={{
        left: tableSetup.x,
        top: tableSetup.y,
        width: tableSetup.width,
        zIndex: 1,
      }}
      tabIndex={0}
      title="Items Table"
    >
      <table
        className="w-full border-separate border-spacing-0"
        style={{
          color: tableSetup.color || DefaultFieldColor,
          fontFamily: tableSetup.fontFamily || DefaultFontFamily,
          fontSize: tableSetup.fontSize,
          fontStyle: tableSetup.italic ? "italic" : "normal",
          fontWeight: tableSetup.bold ? 700 : 400,
          textDecoration: tableSetup.underline ? "underline" : "none",
        }}
      >
        {tableSetup.showHeader ? (
          <thead style={{ backgroundColor: tableSetup.headerBackgroundColor || "#f8fafc", color: tableSetup.headerColor }}>
            <tr>
              {visibleColumns.map((column, columnIndex) => (
                <TableHeaderCell
                  key={column.key}
                  borderSetup={borderSetup}
                  column={column}
                  columnIndex={columnIndex}
                  isEditing={editingColumnKey === column.key}
                  onEditEnd={onHeaderEditEnd}
                  onEditStart={onHeaderEditStart}
                  onTableColumnChange={onTableColumnChange}
                  tableSetup={tableSetup}
                  totalColumns={visibleColumns.length}
                  totalRows={visibleRowCount}
                />
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody>
          {previewRows.map((item, rowIndex) => (
            <tr key={item?.itemCode ?? `preview-row-${rowIndex}`}>
              {visibleColumns.map((column, columnIndex) => (
                <td
                  key={column.key}
                  className="px-2"
                  style={{
                    ...getTableCellBorderStyle({
                      borderColor: tableSetup.borderColor || "#e2e8f0",
                      borderSetup,
                      columnIndex,
                      rowIndex: rowIndex + (tableSetup.showHeader ? 1 : 0),
                      totalColumns: visibleColumns.length,
                      totalRows: visibleRowCount,
                    }),
                    width: column.width,
                    height: tableSetup.rowHeight,
                    paddingInline: tableSetup.cellPaddingX ?? 8,
                    textAlign: column.align,
                    paddingLeft: tableSetup.cellPadding,
                    paddingRight: tableSetup.cellPadding,
                    verticalAlign: tableSetup.verticalAlign,
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {getTableCellPreviewValue(item, column.key)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {isPurchaseRequestReport ? (
          <tfoot>
            <tr>
              <td
                colSpan={Math.max(1, summaryPrefixCount)}
                className="px-2 font-bold"
                style={{
                  backgroundColor: "#eef3fb",
                  borderBottom: borderSetup.bottom ? "1px solid #cbd5e1" : undefined,
                  borderLeft: borderSetup.left ? "1px solid #cbd5e1" : undefined,
                  borderRight: borderSetup.insideVertical ? "1px solid #cbd5e1" : undefined,
                  height: tableSetup.rowHeight,
                  textAlign: "left",
                }}
              >
                *** Nothing Follows ***
              </td>
              {summaryColumnsAfterPrefix.map((column, index) => (
                <td
                  key={column.key}
                  className="px-2 font-bold"
                  style={{
                    backgroundColor: "#eef3fb",
                    borderBottom: borderSetup.bottom ? "1px solid #cbd5e1" : undefined,
                    borderLeft: borderSetup.insideVertical ? "1px solid #cbd5e1" : undefined,
                    borderRight: index === summaryColumnsAfterPrefix.length - 1 && borderSetup.right ? "1px solid #cbd5e1" : undefined,
                    height: tableSetup.rowHeight,
                    textAlign: column.key === "unitCost" ? "right" : column.align,
                  }}
                >
                  {column.key === "unitCost" ? "TOTAL" : column.key === "amount" ? String(reportData.tableTotalAmount ?? "₱0.00") : ""}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : tableSetup.footerRow ? (
          <tfoot>
            <tr style={{ backgroundColor: tableSetup.footerRow.backgroundColor || "#e8f6fc", fontWeight: 700 }}>
              {visibleColumns.map((column, index) => (
                index === 0 ? (
                  <td key={column.key} colSpan={Math.min(tableSetup.footerRow!.labelColSpan, visibleColumns.length)} className="border border-slate-300 px-2" style={{ width: column.width, paddingInline: tableSetup.cellPaddingX ?? 8, textAlign: tableSetup.footerRow!.labelAlign || "right" }}>
                    {tableSetup.footerRow!.label}
                  </td>
                ) : index < tableSetup.footerRow!.labelColSpan ? null : (
                  <td key={column.key} className="border border-slate-300 px-2" style={{ width: column.width, paddingInline: tableSetup.cellPaddingX ?? 8, textAlign: column.align }}>
                    {String(reportData[tableSetup.footerRow!.cells[column.key]] ?? "")}
                  </td>
                )
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

function TableHeaderCell({
  borderSetup,
  column,
  columnIndex,
  isEditing,
  onEditEnd,
  onEditStart,
  onTableColumnChange,
  tableSetup,
  totalColumns,
  totalRows,
}: {
  borderSetup: CustomizeReportTableSetup["borderSetup"];
  column: CustomizeReportTableColumn;
  columnIndex: number;
  isEditing: boolean;
  onEditEnd: () => void;
  onEditStart: (columnKey: CustomizeReportTableColumnKey) => void;
  onTableColumnChange: (
    columnKey: CustomizeReportTableColumnKey,
    updater: (column: CustomizeReportTableColumn) => CustomizeReportTableColumn,
  ) => void;
  tableSetup: CustomizeReportTableSetup;
  totalColumns: number;
  totalRows: number;
}) {
  const editorRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    editorRef.current?.focus();
    editorRef.current?.select();
  }, [isEditing]);

  return (
    <th
      className={`relative cursor-text px-2 transition ${
        isEditing
          ? "bg-orange-100 ring-2 ring-inset ring-orange-300"
          : "hover:bg-orange-50 hover:ring-1 hover:ring-inset hover:ring-orange-200"
      }`}
      onDoubleClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onEditStart(column.key);
      }}
      onPointerDown={(event) => {
        event.stopPropagation();
      }}
      style={{
        ...getTableCellBorderStyle({
          borderColor: tableSetup.borderColor || "#cbd5e1",
          borderSetup: { ...borderSetup, insideHorizontal: tableSetup.headerBottomBorder ?? borderSetup.insideHorizontal },
          columnIndex,
          rowIndex: 0,
          totalColumns,
          totalRows,
        }),
        width: column.width,
        height: tableSetup.rowHeight,
        paddingInline: tableSetup.cellPaddingX ?? tableSetup.cellPadding ?? 8,
        textAlign: column.headerAlign || tableSetup.headerAlign || column.align,
      }}
      title="Double-click to edit column label"
    >
      {isEditing ? (
        <input
          ref={editorRef}
          className="absolute inset-1 z-20 h-[calc(100%-0.5rem)] w-[calc(100%-0.5rem)] rounded-sm border border-orange-400 bg-white px-1 text-inherit outline-none ring-2 ring-orange-200"
          onBlur={onEditEnd}
          onChange={(event) =>
            onTableColumnChange(column.key, (currentColumn) => ({
              ...currentColumn,
              label: event.target.value,
            }))
          }
          onClick={(event) => event.stopPropagation()}
          onDoubleClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === "Escape") {
              event.currentTarget.blur();
            }
          }}
          onPointerDown={(event) => event.stopPropagation()}
          style={{
            textAlign: column.headerAlign || column.align,
          }}
          value={column.label}
        />
      ) : (
        column.label
      )}
    </th>
  );
}

function getTableCellBorderStyle({
  borderColor,
  borderSetup,
  columnIndex,
  rowIndex,
  totalColumns,
  totalRows,
}: {
  borderColor: string;
  borderSetup: CustomizeReportTableSetup["borderSetup"];
  columnIndex: number;
  rowIndex: number;
  totalColumns: number;
  totalRows: number;
}): CSSProperties {
  return {
    borderTop: rowIndex === 0 && borderSetup.top ? `1px solid ${borderColor}` : undefined,
    borderRight:
      columnIndex === totalColumns - 1
        ? borderSetup.right
          ? `1px solid ${borderColor}`
          : undefined
        : borderSetup.insideVertical
          ? `1px solid ${borderColor}`
          : undefined,
    borderBottom:
      rowIndex === totalRows - 1
        ? borderSetup.bottom
          ? `1px solid ${borderColor}`
          : undefined
        : borderSetup.insideHorizontal
          ? `1px solid ${borderColor}`
          : undefined,
    borderLeft: columnIndex === 0 && borderSetup.left ? `1px solid ${borderColor}` : undefined,
  };
}

function getTableCellPreviewValue(item: Record<string, unknown> | null, columnKey: string) {
  if (!item) {
    return "";
  }

  const value = item[columnKey];

  if (
    (columnKey === "unitCost" || columnKey === "amount" || columnKey === "debit" || columnKey === "credit") &&
    typeof value === "number"
  ) {
    return formatCurrency(value);
  }

  return normalizeCustomizeReportValue(value);
}

/** Hovering any item in a group outlines the whole (outermost) group. The built-in Purchase Request group is ignored. */
function getHoverGroupId(groupId?: string) {
  return groupId === PurchaseRequestDefaultGroupId ? null : getTopLevelGroupId(groupId);
}

function AlignmentGuides({ guides }: { guides: AlignmentGuide[] }) {
  return (
    <>
      {guides.map((guide) =>
        guide.kind === "spacing" ? (
          <SpacingGuide guide={guide} key={guide.id} />
        ) : (
          <div
            key={guide.id}
            className={`pointer-events-none absolute z-30 ${
              guide.orientation === "vertical" ? "border-l border-dashed border-pink-500" : "border-t border-dashed border-pink-500"
            }`}
            style={
              guide.orientation === "vertical"
                ? {
                    left: guide.position,
                    top: guide.start,
                    height: guide.end - guide.start,
                  }
                : {
                    left: guide.start,
                    top: guide.position,
                    width: guide.end - guide.start,
                  }
            }
          />
        ),
      )}
    </>
  );
}

/** A measured gap between two items: a line with end caps and the distance in points. Equal gaps are pink. */
function SpacingGuide({ guide }: { guide: AlignmentGuide }) {
  const isHorizontal = guide.orientation === "horizontal";
  const size = guide.end - guide.start;
  const colorClassName = guide.isMeasurement ? "bg-red-500" : guide.isEqualGap ? "bg-pink-500" : "bg-sky-500";

  return (
    <div
      className="pointer-events-none absolute z-30"
      style={
        isHorizontal
          ? { left: guide.start, top: guide.position, width: size, height: 0 }
          : { left: guide.position, top: guide.start, width: 0, height: size }
      }
    >
      <span className={`absolute ${colorClassName} ${isHorizontal ? "inset-x-0 top-0 h-px" : "inset-y-0 left-0 w-px"}`} />
      <span className={`absolute ${colorClassName} ${isHorizontal ? "-top-1 left-0 h-2 w-px" : "-left-1 top-0 h-px w-2"}`} />
      <span className={`absolute ${colorClassName} ${isHorizontal ? "-top-1 right-0 h-2 w-px" : "-left-1 bottom-0 h-px w-2"}`} />
      <span
        className={`absolute whitespace-nowrap rounded px-1 py-px text-[10px] font-semibold leading-none text-white shadow-sm ${colorClassName} ${
          isHorizontal ? "left-1/2 top-1 -translate-x-1/2" : "left-1.5 top-1/2 -translate-y-1/2"
        }`}
      >
        {guide.distance}
      </span>
    </div>
  );
}

function ReportLineElement({
  line,
  previewOffset,
  onElementSelect,
  onEnterGroup,
  onLinePointerDown,
  onPointerMove,
  onPointerUp,
  selectedElementSet,
}: {
  line: CustomizeReportLine;
  previewOffset: number;
  onElementSelect: (event: MouseEvent<HTMLElement>, type: "field" | "line", id: string) => void;
  onEnterGroup: () => void;
  onLinePointerDown: (event: PointerEvent<HTMLButtonElement>, line: CustomizeReportLine) => void;
  onPointerMove: (event: PointerEvent<HTMLButtonElement | HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLButtonElement | HTMLDivElement>) => void;
  selectedElementSet: Set<SelectedElementKey>;
}) {
  const width = line.orientation === "horizontal" ? line.length : Math.max(line.thickness, 8);
  const height = line.orientation === "horizontal" ? Math.max(line.thickness, 8) : line.length;
  const lineInset = Math.max(Math.floor(((line.orientation === "horizontal" ? height : width) - line.thickness) / 2), 0);

  return (
    <button
      data-element-key={getSelectedElementKey("line", line.id)}
      data-group-id={getHoverGroupId(line.groupId) ?? undefined}
      data-report-element="true"
      onDoubleClick={onEnterGroup}
      className={`absolute rounded-sm outline-none transition ${
        selectedElementSet.has(getSelectedElementKey("line", line.id))
          ? "ring-2 ring-orange-300"
          : getHoverGroupId(line.groupId)
            ? ""
            : "hover:ring-2 hover:ring-sky-200"
      } ${line.locked ? "cursor-not-allowed opacity-70" : "cursor-default"}`}
      onClick={(event) => {
        // Mouse clicks are already selected on pointer down; selecting again here would undo a Ctrl/Shift toggle.
        if (event.detail === 0) onElementSelect(event, "line", line.id);
      }}
      onPointerDown={(event) => onLinePointerDown(event, line)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{
        left: line.x,
        top: line.y + previewOffset,
        width,
        height,
        zIndex: line.zIndex ?? 1,
        background:
          line.orientation === "horizontal"
            ? `linear-gradient(to bottom, transparent ${lineInset}px, ${line.color} ${lineInset}px, ${line.color} ${lineInset + line.thickness}px, transparent ${lineInset + line.thickness}px)`
            : `linear-gradient(to right, transparent ${lineInset}px, ${line.color} ${lineInset}px, ${line.color} ${lineInset + line.thickness}px, transparent ${lineInset + line.thickness}px)`,
      }}
      title={line.label}
      type="button"
    />
  );
}

function ReportFieldElement({
  field,
  previewOffset,
  isEditing,
  onElementSelect,
  onLogoFileDrop,
  onFieldInlineEditEnd,
  onFieldInlineEditStart,
  onFieldInlineTextChange,
  onFieldPointerDown,
  onPointerMove,
  onPointerUp,
  onResizePointerDown,
  reportData,
  selectedElementSet,
  selectedElementType,
  selectedFieldId,
}: {
  field: CustomizeReportField;
  previewOffset: number;
  isEditing: boolean;
  onElementSelect: (event: MouseEvent<HTMLElement>, type: "field" | "line", id: string) => void;
  onLogoFileDrop: (file: File, fieldId: string) => void;
  onFieldInlineEditEnd: () => void;
  onFieldInlineEditStart: (field: CustomizeReportField) => void;
  onFieldInlineTextChange: (fieldId: string, value: string) => void;
  onFieldPointerDown: (event: PointerEvent<HTMLDivElement>, field: CustomizeReportField) => void;
  onPointerMove: (event: PointerEvent<HTMLButtonElement | HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLButtonElement | HTMLDivElement>) => void;
  onResizePointerDown: (event: PointerEvent<HTMLDivElement>, field: CustomizeReportField, resizeHandle: ResizeHandle) => void;
  reportData: Record<string, unknown>;
  selectedElementSet: Set<SelectedElementKey>;
  selectedElementType: "field" | "line" | "table";
  selectedFieldId: string;
}) {
  const [isLogoDragOver, setIsLogoDragOver] = useState(false);
  const previewValue = getFieldPreviewValue(field, reportData);
  const fieldLineHeight = field.lineHeight
    ? `${field.lineHeight}px`
    : field.verticalAlign
      ? "1.2"
      : String(previewValue).includes("\n")
        ? `${Math.round(field.fontSize * 1.2)}px`
        : `${field.height}px`;
  const isSelected = selectedElementSet.has(getSelectedElementKey("field", field.id));
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const isScannableCodeField = field.id === "pr-barcode" || field.binding === "referenceCodeImage";
  const codeValue = String(reportData[field.binding === "referenceCodeImage" ? "documentNo" : field.binding] ?? "");
  const codeDataUrl = useMemo(
    () => (isScannableCodeField ? createCustomizeReportCodeDataUrl(field.codeFormat || "barcode", codeValue) : ""),
    [codeValue, field.codeFormat, isScannableCodeField],
  );

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    editorRef.current?.focus();
    editorRef.current?.select();
  }, [isEditing]);

  return (
    <div
      data-element-key={getSelectedElementKey("field", field.id)}
      data-group-id={getHoverGroupId(field.groupId) ?? undefined}
      data-report-element="true"
      className={`absolute overflow-visible rounded-sm border text-slate-900 outline-none transition ${
        isLogoDragOver
          ? "border-blue-500 bg-blue-100/80 ring-2 ring-blue-300"
          : field.type === "shape"
            ? // Shapes show their real look: no tinted box behind them, only an outline when selected or hovered.
              isSelected
              ? "border-orange-400 ring-2 ring-orange-200"
              : getHoverGroupId(field.groupId)
                ? "border-transparent"
                : "border-transparent hover:border-sky-400"
          : isSelected
            ? "border-orange-400 bg-orange-50/80 ring-2 ring-orange-200"
            : getHoverGroupId(field.groupId)
              ? "border-sky-200 bg-sky-50/70"
              : "border-sky-200 bg-sky-50/70 hover:border-sky-400"
      } ${field.locked ? "cursor-not-allowed opacity-80" : "cursor-default"}`}
      onClick={(event) => {
        // Mouse clicks are already selected on pointer down; selecting again here would undo a Ctrl/Shift toggle.
        if (event.detail === 0) onElementSelect(event, "field", field.id);
      }}
      onDragOver={(event) => {
        if (field.type === "image") {
          event.preventDefault();
          setIsLogoDragOver(true);
        }
      }}
      onDragLeave={() => setIsLogoDragOver(false)}
      onDrop={(event) => {
        if (field.type !== "image") return;
        event.preventDefault();
        event.stopPropagation();
        setIsLogoDragOver(false);
        const file = event.dataTransfer.files[0];
        if (file) onLogoFileDrop(file, field.id);
      }}
      onDoubleClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onFieldInlineEditStart(field);
      }}
      onPointerDown={(event) => onFieldPointerDown(event, field)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="button"
      style={{
        left: field.x, top: field.y + previewOffset, width: field.width, height: field.height,
        fontSize: field.fontSize, fontFamily: field.fontFamily || DefaultFontFamily,
        fontWeight: field.bold ? 700 : 400, fontStyle: field.italic ? "italic" : "normal",
        color: field.color || DefaultFieldColor, backgroundColor: field.backgroundColor,
        boxShadow: field.id === "purpose" ? "inset 0 0 0 1px #cbd5e1" : undefined,
        textDecoration: field.underline ? "underline" : "none", textAlign: field.align,
        lineHeight: fieldLineHeight, zIndex: field.zIndex ?? 1,
      }}
      tabIndex={0}
    >
      {isScannableCodeField ? (
        codeDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={field.label} className="h-full w-full object-contain" draggable={false} src={codeDataUrl} />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-white px-2 text-center text-[10px] text-slate-400">
            {field.codeFormat === "qrcode" ? "QR code" : "Barcode"} will be generated from the document number
          </div>
        )
      ) : field.type === "shape" ? (
        <span
          className="pointer-events-none block h-full w-full"
          // Built from the field's own shape settings by our SVG helper (colors are escaped).
          dangerouslySetInnerHTML={{ __html: createFieldShapeSvg(field) }}
        />
      ) : field.type === "image" && (field.src || reportData[field.binding]) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={field.label}
          className="h-full w-full object-contain"
          draggable={false}
          src={field.src || String(reportData[field.binding])}
        />
      ) : field.type === "image" ? (
        <div className="flex h-full w-full items-center justify-center rounded border border-dashed border-slate-300 text-xs text-slate-400">
          {isLogoDragOver ? "Drop logo here" : "Drop logo here or use Tools → Logo"}
        </div>
      ) : isEditing ? (
        <textarea
          ref={editorRef}
          className="absolute inset-0 z-50 h-full w-full resize-none border border-orange-400 bg-white px-1 outline-none ring-2 ring-orange-200"
          onBlur={onFieldInlineEditEnd}
          onChange={(event) => onFieldInlineTextChange(field.id, event.target.value)}
          onClick={(event) => event.stopPropagation()}
          onDoubleClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.blur();
            }
          }}
          onPointerDown={(event) => event.stopPropagation()}
          style={{
            color: field.color || DefaultFieldColor, fontFamily: field.fontFamily || DefaultFontFamily,
            fontSize: field.fontSize, fontStyle: field.italic ? "italic" : "normal",
            fontWeight: field.bold ? 700 : 400, lineHeight: fieldLineHeight,
            textAlign: field.align, textDecoration: field.underline ? "underline" : "none",
          }}
          value={String(previewValue)}
        />
      ) : (
        <div
          className={`h-full w-full overflow-hidden whitespace-pre-wrap ${
            field.id === "purpose"
              ? "px-2 py-1"
              : ["pr-prepared-label", "pr-reviewed-label", "pr-approved-label", "pr-reference-label"].includes(field.id)
                ? "flex items-center px-2"
                : "px-1"
          }`}
          style={
            field.verticalAlign
              ? {
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: field.verticalAlign === "top" ? "flex-start" : field.verticalAlign === "bottom" ? "flex-end" : "center",
                  overflowWrap: "anywhere",
                }
              : undefined
          }
        >
          {previewValue}
        </div>
      )}
      {isSelected &&
        field.id === selectedFieldId &&
        selectedElementType === "field" &&
        !field.locked &&
        (["nw", "ne", "sw", "se"] as const).map((resizeHandle) => (
          <div
            key={resizeHandle}
            data-report-element="true"
            className={`absolute z-40 h-3 w-3 rounded-full border border-orange-500 bg-white shadow-sm ${
              resizeHandle.includes("n") ? "-top-1.5" : "-bottom-1.5"
            } ${resizeHandle.includes("w") ? "-left-1.5" : "-right-1.5"} ${
              resizeHandle === "nw" || resizeHandle === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize"
            }`}
            onPointerCancel={onPointerUp}
            onPointerDown={(event) => onResizePointerDown(event, field, resizeHandle)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            title="Resize"
          />
        ))}
    </div>
  );
}
