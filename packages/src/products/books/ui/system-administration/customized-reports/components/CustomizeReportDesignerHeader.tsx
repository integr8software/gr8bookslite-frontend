import { FileText, FileCog, LayoutTemplate, Redo2, RefreshCcw, Save, SlidersHorizontal, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import {
  CustomizeReportModuleCategories,
  MaxZoom,
  MinZoom,
  PrimaryButtonClassName,
  ReportToolbarSelectClassName,
  ToolbarButtonClassName,
  ZoomStep,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import {
  CustomizeReportModuleOptions,
  getCustomizeReportPresetTemplates,
} from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import type { CustomizeReportModuleOption } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import type { DisbursementVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { clamp } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

type CustomizeReportDesignerHeaderProps = {
  accentColor: string;
  canRedo: boolean;
  canUndo: boolean;
  dvPreviewError: boolean;
  dvPreviewIsLoading: boolean;
  dvPreviewRecords: DisbursementVoucherRecord[];
  isRendering: boolean;
  selectedDvPreviewId: string;
  selectedPresetTemplateId: string;
  selectedReport: CustomizeReportModuleOption;
  selectedReportId: string;
  zoom: number;
  onOpenTools: () => void;
  onAccentColorChange: (color: string) => void;
  onOpenPageSetup: () => void;
  onPresetTemplateApply: () => void;
  onPreviewPdf: () => void;
  onRedoLayout: () => void;
  onResetLayout: () => void;
  onSaveLayout: () => void;
  onSelectedPresetTemplateIdChange: (templateId: string) => void;
  onSelectedReportIdChange: (reportId: string) => void;
  onSelectedDvPreviewIdChange: (voucherId: string) => void;
  onUndoLayout: () => void;
  onZoomChange: (zoom: number) => void;
};

export function CustomizeReportDesignerHeader({
  accentColor,
  canRedo,
  canUndo,
  dvPreviewError,
  dvPreviewIsLoading,
  dvPreviewRecords,
  isRendering,
  onOpenTools,
  onAccentColorChange,
  onOpenPageSetup,
  onPresetTemplateApply,
  onPreviewPdf,
  onRedoLayout,
  onResetLayout,
  onSaveLayout,
  onSelectedPresetTemplateIdChange,
  onSelectedReportIdChange,
  onSelectedDvPreviewIdChange,
  onUndoLayout,
  onZoomChange,
  selectedPresetTemplateId,
  selectedReport,
  selectedReportId,
  selectedDvPreviewId,
  zoom,
}: CustomizeReportDesignerHeaderProps) {
  const availablePresetTemplates = getCustomizeReportPresetTemplates(selectedReportId);
  const activePresetTemplateId = availablePresetTemplates.some((template) => template.id === selectedPresetTemplateId)
    ? selectedPresetTemplateId
    : availablePresetTemplates[0]?.id ?? "";

  return (
    <section className="mb-4 rounded-md border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-4 p-4 lg:grid-cols-[minmax(220px,1fr)_auto] lg:items-start">
        <ModuleHeader
          description="Drag fields, adjust alignment, save the layout, then preview the PDF."
          eyebrow="jsreport PDF Designer"
          title={`${selectedReport.label} Report`}
          titleAs="h1"
        />

        <div className="flex flex-wrap items-center justify-start gap-2 lg:justify-end">
          <button
            className={`${ToolbarButtonClassName} px-2.5`}
            disabled={!canUndo}
            onClick={onUndoLayout}
            title="Undo (Ctrl+Z)"
            type="button"
          >
            <Undo2 className="h-4 w-4" />
            <span className="sr-only">Undo</span>
          </button>
          <button
            className={`${ToolbarButtonClassName} px-2.5`}
            disabled={!canRedo}
            onClick={onRedoLayout}
            title="Redo (Ctrl+Y)"
            type="button"
          >
            <Redo2 className="h-4 w-4" />
            <span className="sr-only">Redo</span>
          </button>
          <div className="inline-flex h-9 items-center overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
            <button
              className="flex h-9 w-9 items-center justify-center text-slate-600 transition hover:bg-slate-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={zoom <= MinZoom}
              onClick={() => onZoomChange(clamp(zoom - ZoomStep, MinZoom, MaxZoom))}
              title="Zoom out"
              type="button"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="min-w-14 border-x border-slate-200 px-2 text-center text-sm font-semibold text-slate-700">{zoom}%</span>
            <button
              className="flex h-9 w-9 items-center justify-center text-slate-600 transition hover:bg-slate-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={zoom >= MaxZoom}
              onClick={() => onZoomChange(clamp(zoom + ZoomStep, MinZoom, MaxZoom))}
              title="Zoom in"
              type="button"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
          <button className={ToolbarButtonClassName} onClick={onOpenTools} type="button">
            <SlidersHorizontal className="h-4 w-4" />
            Tools
          </button>
          <button className={ToolbarButtonClassName} onClick={onOpenPageSetup} type="button">
            <FileCog className="h-4 w-4" />
            Page Setup
          </button>
          <button className={ToolbarButtonClassName} onClick={onResetLayout} type="button">
            <RefreshCcw className="h-4 w-4" />
            Reset
          </button>
          <button className={ToolbarButtonClassName} onClick={onSaveLayout} type="button">
            <Save className="h-4 w-4" />
            Save Layout
          </button>
          <button className={PrimaryButtonClassName} disabled={isRendering} onClick={onPreviewPdf} type="button">
            <FileText className="h-4 w-4" />
            {isRendering ? "Rendering..." : "Preview PDF"}
          </button>
        </div>
      </div>

      <div className={`grid gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3 ${selectedReportId === "cash-disbursement-disbursement-voucher" ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-semibold uppercase text-slate-500">Report Module</span>
          <select
            className={`${ReportToolbarSelectClassName} w-full`}
            onChange={(event) => onSelectedReportIdChange(event.target.value)}
            value={selectedReportId}
          >
            {CustomizeReportModuleCategories.map((category) => (
              <optgroup key={category} label={category}>
                {CustomizeReportModuleOptions.filter((report) => report.category === category).map((report) => (
                  <option key={report.id} value={report.id}>
                    {report.label} ({report.moduleCode})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        {selectedReportId === "cash-disbursement-disbursement-voucher" && (
          <label className="flex min-w-0 flex-col gap-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Preview Voucher</span>
            <select
              className={`${ReportToolbarSelectClassName} w-full`}
              disabled={dvPreviewIsLoading || dvPreviewRecords.length === 0}
              onChange={(event) => onSelectedDvPreviewIdChange(event.target.value)}
              value={selectedDvPreviewId}
            >
              {dvPreviewRecords.length === 0 && (
                <option value="">{dvPreviewError ? "Unable to load vouchers" : dvPreviewIsLoading ? "Loading vouchers..." : "No vouchers found"}</option>
              )}
              {dvPreviewRecords.map((voucher) => (
                <option key={voucher.id} value={voucher.id}>
                  {voucher.voucherNo || "Draft"} — {voucher.partyName || "No payee"}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-semibold uppercase text-slate-500">Preset Template</span>
          <span className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2">
            <select
              className={`${ReportToolbarSelectClassName} w-full`}
              onChange={(event) => onSelectedPresetTemplateIdChange(event.target.value)}
              value={activePresetTemplateId}
            >
              {availablePresetTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
            <button
              className={`${ToolbarButtonClassName} px-2.5`}
              onClick={onPresetTemplateApply}
              title={
                availablePresetTemplates.find((template) => template.id === activePresetTemplateId)?.description ||
                "Apply preset template"
              }
              type="button"
            >
              <LayoutTemplate className="h-4 w-4" />
              Apply
            </button>
          </span>
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-semibold uppercase text-slate-500">Accent Color</span>
          <span className="flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-2 shadow-sm">
            <input
              aria-label="Report accent color"
              className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
              onChange={(event) => onAccentColorChange(event.target.value)}
              type="color"
              value={accentColor}
            />
            <span className="font-mono text-xs uppercase text-slate-600">{accentColor}</span>
          </span>
        </label>
      </div>
    </section>
  );
}
