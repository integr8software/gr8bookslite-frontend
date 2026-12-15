import { Grid3x3, ImagePlus, Maximize, Minus, Settings2, Type, ZoomIn, ZoomOut } from "lucide-react";
import type { ChangeEvent } from "react";
import { CustomizeReportShortcutsPopover } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportShortcutsPopover";
import {
  MaxZoom,
  MinZoom,
  ZoomStep,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import { clamp } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

const ToolbarItemClassName =
  "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-50";
const ToolbarIconClassName =
  "flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition hover:bg-orange-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-50";
const LogoUploadInputId = "customize-report-toolbar-logo-upload";

type CustomizeReportCanvasToolbarProps = {
  snapToGrid: boolean;
  zoom: number;
  onAddLine: () => void;
  onAddText: () => void;
  onFitZoom: () => void;
  onLogoUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onOpenGridSettings: () => void;
  onSnapToGridChange: (snapToGrid: boolean) => void;
  onZoomChange: (zoom: number) => void;
};

export function CustomizeReportCanvasToolbar({
  onAddLine,
  onAddText,
  onFitZoom,
  onLogoUpload,
  onOpenGridSettings,
  onSnapToGridChange,
  onZoomChange,
  snapToGrid,
  zoom,
}: CustomizeReportCanvasToolbarProps) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1.5 shadow-sm">
      <span className="mr-1 text-[11px] font-bold uppercase text-slate-400">Add</span>
      <button className={ToolbarItemClassName} onClick={onAddText} title="Add a text box to the page" type="button">
        <Type className="h-4 w-4" />
        Text
      </button>
      <button className={ToolbarItemClassName} onClick={onAddLine} title="Add a line to the page" type="button">
        <Minus className="h-4 w-4" />
        Line
      </button>
      <label className={`${ToolbarItemClassName} cursor-pointer`} htmlFor={LogoUploadInputId} title="Upload a logo or image">
        <ImagePlus className="h-4 w-4" />
        Logo
      </label>
      <input accept="image/*" className="hidden" id={LogoUploadInputId} onChange={onLogoUpload} type="file" />

      <span className="mx-1 h-5 w-px bg-slate-200" />

      <button
        aria-pressed={snapToGrid}
        className={`${ToolbarItemClassName} ${snapToGrid ? "bg-orange-50 text-orange-600" : ""}`}
        onClick={() => onSnapToGridChange(!snapToGrid)}
        title="Line items up to a grid while dragging"
        type="button"
      >
        <Grid3x3 className="h-4 w-4" />
        Snap to grid
      </button>
      <button className={ToolbarIconClassName} onClick={onOpenGridSettings} title="Grid settings" type="button">
        <Settings2 className="h-4 w-4" />
        <span className="sr-only">Grid settings</span>
      </button>

      <div className="ml-auto flex items-center gap-1">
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
        <button className={ToolbarItemClassName} onClick={onFitZoom} title="Fit the page to the screen width" type="button">
          <Maximize className="h-4 w-4" />
          Fit
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <CustomizeReportShortcutsPopover />
      </div>
    </div>
  );
}
