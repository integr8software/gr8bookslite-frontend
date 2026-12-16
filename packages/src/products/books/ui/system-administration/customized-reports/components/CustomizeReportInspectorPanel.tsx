import { Copy, Eye, EyeOff, Group, Ungroup } from "lucide-react";
import { useState } from "react";
import { AlignDistributePanel } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportAlignDistributePanel";
import { CustomizeReportFieldInspector } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportFieldInspector";
import { CustomizeReportLineInspector } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportLineInspector";
import { CustomizeReportTableInspector } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/components/CustomizeReportTableInspector";
import { ToolbarButtonClassName } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import type {
  AlignDistributionAction,
  ReportElementBounds,
  SelectedElementKey,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportDesignerTypes";
import type {
  CustomizeReportField,
  CustomizeReportLine,
  CustomizeReportMarginSetup,
  CustomizeReportPageSetup,
  CustomizeReportTableColumn,
  CustomizeReportTableColumnKey,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

type SelectedReportElement = {
  bounds: ReportElementBounds;
  id: string;
  key: SelectedElementKey;
  type: "field" | "line" | "table";
};

type CustomizeReportInspectorPanelProps = {
  canGroupSelection: boolean;
  canUngroupSelection: boolean;
  hasMultiSelection: boolean;
  marginSetup: CustomizeReportMarginSetup;
  pageSetup: CustomizeReportPageSetup;
  reportData: Record<string, unknown>;
  selectedElementType: "field" | "line" | "table";
  selectedElements: SelectedReportElement[];
  selectedField: CustomizeReportField;
  selectedLine: CustomizeReportLine | null;
  tableSetup: CustomizeReportTableSetup;
  templatePreview: string;
  onAddTableColumn: () => void;
  onAlignDistribute: (action: AlignDistributionAction) => void;
  onDeleteField: () => void;
  onDeleteLine: () => void;
  onDuplicate: () => void;
  onGroup: () => void;
  onLayer: (action: "backward" | "forward" | "back" | "front") => void;
  onRemoveTableColumn: (columnKey: CustomizeReportTableColumnKey) => void;
  onTableColumnChange: (
    columnKey: CustomizeReportTableColumnKey,
    updater: (column: CustomizeReportTableColumn) => CustomizeReportTableColumn,
  ) => void;
  onTableSetupChange: (
    updater: (setup: CustomizeReportTableSetup) => CustomizeReportTableSetup,
  ) => void;
  onReplaceImage: (file: File, fieldId: string) => void;
  onToggleLock: () => void;
  onToggleVisible: () => void;
  onUngroup: () => void;
  onUpdateField: (updater: (field: CustomizeReportField) => CustomizeReportField) => void;
  onUpdateLine: (updater: (line: CustomizeReportLine) => CustomizeReportLine) => void;
};

export function CustomizeReportInspectorPanel({
  canGroupSelection,
  canUngroupSelection,
  hasMultiSelection,
  marginSetup,
  onAddTableColumn,
  onAlignDistribute,
  onDeleteField,
  onDeleteLine,
  onDuplicate,
  onGroup,
  onLayer,
  onRemoveTableColumn,
  onTableColumnChange,
  onTableSetupChange,
  onReplaceImage,
  onToggleLock,
  onToggleVisible,
  onUngroup,
  onUpdateField,
  onUpdateLine,
  pageSetup,
  reportData,
  selectedElementType,
  selectedElements,
  selectedField,
  selectedLine,
  tableSetup,
  templatePreview,
}: CustomizeReportInspectorPanelProps) {
  const [isTemplatePreviewVisible, setIsTemplatePreviewVisible] = useState(false);

  return (
    <aside className="rounded-md border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-3">
        <p className="text-sm font-bold text-slate-800">Properties</p>
        <p className="text-xs text-slate-500">
          {hasMultiSelection
            ? `${selectedElements.length} items selected`
            : selectedElementType === "line" && selectedLine
              ? selectedLine.label
              : selectedElementType === "table"
                ? "Items Table"
              : selectedField.label}
        </p>
        <p className="mt-1 text-[11px] text-slate-400">
          {hasMultiSelection
            ? "Use the buttons below to align or group the selected items."
            : "Click an item on the page to edit it. Shift+click to select more than one."}
        </p>
      </div>

      {hasMultiSelection ? (
        <MultiSelectionActionPanel
          canGroup={canGroupSelection}
          canUngroup={canUngroupSelection}
          onDuplicate={onDuplicate}
          onGroup={onGroup}
          onUngroup={onUngroup}
        />
      ) : canUngroupSelection ? (
        <SingleGroupActionPanel onUngroup={onUngroup} />
      ) : null}

      {hasMultiSelection ? <AlignDistributePanel onAction={onAlignDistribute} /> : null}

      {hasMultiSelection ? null : selectedElementType === "table" ? (
        <CustomizeReportTableInspector
          marginSetup={marginSetup}
          onAddColumn={onAddTableColumn}
          onRemoveColumn={onRemoveTableColumn}
          onTableColumnChange={onTableColumnChange}
          onTableSetupChange={onTableSetupChange}
          pageSetup={pageSetup}
          tableSetup={tableSetup}
        />
      ) : selectedElementType === "line" && selectedLine ? (
        <CustomizeReportLineInspector
          line={selectedLine}
          onDelete={onDeleteLine}
          onDuplicate={onDuplicate}
          onLayer={onLayer}
          onToggleLock={onToggleLock}
          onToggleVisible={onToggleVisible}
          pageSetup={pageSetup}
          onUpdate={onUpdateLine}
        />
      ) : (
        <CustomizeReportFieldInspector
          field={selectedField}
          onDelete={onDeleteField}
          onDuplicate={onDuplicate}
          onLayer={onLayer}
          onToggleLock={onToggleLock}
          onReplaceImage={onReplaceImage}
          onToggleVisible={onToggleVisible}
          pageSetup={pageSetup}
          reportData={reportData}
          onUpdate={onUpdateField}
        />
      )}

      <div className="mt-5 border-t border-slate-100 pt-3">
        <button
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 transition hover:text-orange-600"
          onClick={() => setIsTemplatePreviewVisible((currentValue) => !currentValue)}
          type="button"
        >
          {isTemplatePreviewVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {isTemplatePreviewVisible ? "Hide template code (advanced)" : "Show template code (advanced)"}
        </button>
        {isTemplatePreviewVisible ? (
          <textarea
            className="mt-3 h-52 w-full resize-none rounded-md border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] text-slate-100 outline-none"
            readOnly
            value={templatePreview}
          />
        ) : null}
      </div>
    </aside>
  );
}

function MultiSelectionActionPanel({
  canGroup,
  canUngroup,
  onDuplicate,
  onGroup,
  onUngroup,
}: {
  canGroup: boolean;
  canUngroup: boolean;
  onDuplicate: () => void;
  onGroup: () => void;
  onUngroup: () => void;
}) {
  return (
    <div className="mb-4 rounded-md border border-slate-200 bg-slate-50 p-3">
      <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Selection</p>
      <div className="grid grid-cols-3 gap-2">
        <button className={`${ToolbarButtonClassName} px-2`} onClick={onDuplicate} type="button">
          <Copy className="h-4 w-4" />
          Copy
        </button>
        <button
          className={`${ToolbarButtonClassName} px-2`}
          disabled={!canGroup}
          onClick={onGroup}
          type="button"
        >
          <Group className="h-4 w-4" />
          Group
        </button>
        <button
          className={`${ToolbarButtonClassName} px-2`}
          disabled={!canUngroup}
          onClick={onUngroup}
          type="button"
        >
          <Ungroup className="h-4 w-4" />
          Ungroup
        </button>
      </div>
    </div>
  );
}

function SingleGroupActionPanel({ onUngroup }: { onUngroup: () => void }) {
  return (
    <div className="mb-4 rounded-md border border-slate-200 bg-slate-50 p-3">
      <button className={`${ToolbarButtonClassName} w-full justify-center px-2`} onClick={onUngroup} type="button">
        <Ungroup className="h-4 w-4" />
        Ungroup
      </button>
    </div>
  );
}
