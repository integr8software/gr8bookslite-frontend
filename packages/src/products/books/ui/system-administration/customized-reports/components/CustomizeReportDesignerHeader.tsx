import { FileText, Save } from "lucide-react";
import { CustomizeReportSwitcher } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportSwitcher";
import {
  PrimaryButtonClassName,
  ToolbarButtonClassName,
} from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import type { CustomizeReportModuleOption } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

type CustomizeReportDesignerHeaderProps = {
  hasUnsavedChanges: boolean;
  isRendering: boolean;
  selectedReport: CustomizeReportModuleOption;
  selectedReportId: string;
  onPreviewPdf: () => void;
  onSaveLayout: () => void;
  onSelectedReportIdChange: (reportId: string) => void;
};

export function CustomizeReportDesignerHeader({
  hasUnsavedChanges,
  isRendering,
  onPreviewPdf,
  onSaveLayout,
  onSelectedReportIdChange,
  selectedReport,
  selectedReportId,
}: CustomizeReportDesignerHeaderProps) {
  return (
    <section className="mb-3 flex flex-wrap items-center gap-3 rounded-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="min-w-0 flex-1">
        <ModuleHeader
          className="min-w-0"
          description="Design how this report looks when printed. Click the title to switch reports."
          eyebrow="Report Layout Designer"
          title={
            <CustomizeReportSwitcher
              onSelectedReportIdChange={onSelectedReportIdChange}
              selectedReport={selectedReport}
              selectedReportId={selectedReportId}
            />
          }
          titleAs="h1"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          aria-live="polite"
          className={`inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold ${
            hasUnsavedChanges ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200" : "text-emerald-700"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${hasUnsavedChanges ? "bg-amber-500" : "bg-emerald-500"}`} />
          {hasUnsavedChanges ? "Unsaved changes" : "All changes saved"}
        </span>
        <button
          className={hasUnsavedChanges ? PrimaryButtonClassName : ToolbarButtonClassName}
          onClick={onSaveLayout}
          title="Save this layout so it is used when printing this report"
          type="button"
        >
          <Save className="h-4 w-4" />
          Save Layout
        </button>
        <button
          className={hasUnsavedChanges ? ToolbarButtonClassName : PrimaryButtonClassName}
          disabled={isRendering}
          onClick={onPreviewPdf}
          title="Open a PDF preview with sample data"
          type="button"
        >
          <FileText className="h-4 w-4" />
          {isRendering ? "Rendering..." : "Preview PDF"}
        </button>
      </div>
    </section>
  );
}
