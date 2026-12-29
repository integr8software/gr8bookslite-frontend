import { FileCog, Grid3x3, ImagePlus, LayoutTemplate, Maximize, Redo2, RefreshCcw, Settings2, Type, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import type { ChangeEvent } from "react";
import { CustomizeReportShapesMenu } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportShapesMenu";
import type { CustomizeReportShapeKind } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { CustomizeReportShortcutsPopover } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportShortcutsPopover";
import {
  MaxZoom,
  MinZoom,
  ZoomStep,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import { getCustomizeReportPresetTemplates } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import { clamp } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

const ToolbarItemClassName =
  "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-50";
const ToolbarIconClassName =
  "flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-orange-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-50";
const LogoUploadInputId = "customize-report-toolbar-logo-upload";

type CustomizeReportCanvasToolbarProps = {
  accentColor: string;
  canRedo: boolean;
  canUndo: boolean;
  onRedo: () => void;
  onReset: () => void;
  onUndo: () => void;
  selectedReportId: string;
  snapToGrid: boolean;
  zoom: number;
  onAccentColorChange: (color: string) => void;
  onAddLine: () => void;
  onAddShape: (kind: CustomizeReportShapeKind) => void;
  onAddText: () => void;
  onApplyTemplate: (templateId: string) => void;
  onFitZoom: () => void;
  onLogoUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onOpenGridSettings: () => void;
  onOpenPageSetup: () => void;
  onSnapToGridChange: (snapToGrid: boolean) => void;
  onZoomChange: (zoom: number) => void;
};

export function CustomizeReportCanvasToolbar({
  accentColor,
  canRedo,
  canUndo,
  onRedo,
  onReset,
  onUndo,
  onAccentColorChange,
  onAddLine,
  onAddShape,
  onAddText,
  onApplyTemplate,
  onFitZoom,
  onLogoUpload,
  onOpenGridSettings,
  onOpenPageSetup,
  onSnapToGridChange,
  onZoomChange,
  selectedReportId,
  snapToGrid,
  zoom,
}: CustomizeReportCanvasToolbarProps) {
  const presetTemplates = getCustomizeReportPresetTemplates(selectedReportId);

  return (
    <div className="mb-2 flex items-center gap-1 overflow-x-auto whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1.5 shadow-sm">
      <button className={ToolbarItemClassName} onClick={onAddText} title="Add a text box to the page" type="button">
        <Type className="h-4 w-4" />
        Text
      </button>
      <CustomizeReportShapesMenu buttonClassName={ToolbarItemClassName} onAddLine={onAddLine} onAddShape={onAddShape} />
      <label className={`${ToolbarItemClassName} cursor-pointer`} htmlFor={LogoUploadInputId} title="Upload a logo or image">
        <ImagePlus className="h-4 w-4" />
        Logo
      </label>
      <input accept="image/*" className="hidden" id={LogoUploadInputId} onChange={onLogoUpload} type="file" />

      <span className="mx-1 h-5 w-px bg-slate-200" />

      <label className={`${ToolbarItemClassName} relative cursor-pointer`} title="Replace the layout with a ready-made design">
        <LayoutTemplate className="h-4 w-4" />
        Template
        <select
          aria-label="Start from a template"
          className="absolute inset-0 cursor-pointer opacity-0"
          onChange={(event) => {
            if (event.target.value) {
              onApplyTemplate(event.target.value);
            }
          }}
          value=""
        >
          <option disabled value="">
            Start from a template...
          </option>
          {presetTemplates.map((template) => (
            <option key={template.id} value={template.id}>
              {template.name}
            </option>
          ))}
        </select>
      </label>
      <label className={`${ToolbarItemClassName} cursor-pointer`} title="Theme color for headings and table header">
        <span className="relative h-4 w-4 overflow-hidden rounded border border-slate-300" style={{ backgroundColor: accentColor }}>
          <input
            aria-label="Report theme color"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={(event) => onAccentColorChange(event.target.value)}
            type="color"
            value={accentColor}
          />
        </span>
        Color
      </label>
      <button className={ToolbarItemClassName} onClick={onOpenPageSetup} title="Paper size, orientation, and margins" type="button">
        <FileCog className="h-4 w-4" />
        Page Setup
      </button>

      <span className="mx-1 h-5 w-px bg-slate-200" />

      <button
        aria-pressed={snapToGrid}
        className={`${ToolbarItemClassName} ${snapToGrid ? "bg-orange-50 text-orange-600" : ""}`}
        onClick={() => onSnapToGridChange(!snapToGrid)}
        title="Snap to grid: line items up to a grid while dragging"
        type="button"
      >
        <Grid3x3 className="h-4 w-4" />
        <span className="sr-only">Snap to grid</span>
      </button>
      <button className={ToolbarIconClassName} onClick={onOpenGridSettings} title="Grid settings" type="button">
        <Settings2 className="h-4 w-4" />
        <span className="sr-only">Grid settings</span>
      </button>

      <div className="ml-auto flex shrink-0 items-center gap-1">
        <button className={ToolbarIconClassName} disabled={!canUndo} onClick={onUndo} title="Undo (Ctrl+Z)" type="button">
          <Undo2 className="h-4 w-4" />
          <span className="sr-only">Undo</span>
        </button>
        <button className={ToolbarIconClassName} disabled={!canRedo} onClick={onRedo} title="Redo (Ctrl+Y)" type="button">
          <Redo2 className="h-4 w-4" />
          <span className="sr-only">Redo</span>
        </button>
        <button className={ToolbarIconClassName} onClick={onReset} title="Reset to the original layout" type="button">
          <RefreshCcw className="h-4 w-4" />
          <span className="sr-only">Reset layout</span>
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button
          className={ToolbarIconClassName}
          disabled={zoom <= MinZoom}
          onClick={() => onZoomChange(clamp(zoom - ZoomStep, MinZoom, MaxZoom))}
          title="Zoom out"
          type="button"
        >
          <ZoomOut className="h-4 w-4" />
          <span className="sr-only">Zoom out</span>
        </button>
        <button
          className="h-8 min-w-12 rounded-md px-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          onClick={() => onZoomChange(100)}
          title="Reset zoom to 100%"
          type="button"
        >
          {zoom}%
        </button>
        <button
          className={ToolbarIconClassName}
          disabled={zoom >= MaxZoom}
          onClick={() => onZoomChange(clamp(zoom + ZoomStep, MinZoom, MaxZoom))}
          title="Zoom in"
          type="button"
        >
          <ZoomIn className="h-4 w-4" />
          <span className="sr-only">Zoom in</span>
        </button>
        <button className={ToolbarIconClassName} onClick={onFitZoom} title="Fit the page to the screen width" type="button">
          <Maximize className="h-4 w-4" />
          <span className="sr-only">Fit</span>
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <CustomizeReportShortcutsPopover />
      </div>
    </div>
  );
}
