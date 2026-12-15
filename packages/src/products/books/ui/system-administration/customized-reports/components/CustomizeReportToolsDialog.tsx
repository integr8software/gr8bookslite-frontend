import { X } from "lucide-react";
import { InspectorNumberInputClassName } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import { clamp } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

type CustomizeReportToolsDialogProps = {
  gridSize: number;
  isOpen: boolean;
  snapToGrid: boolean;
  onClose: () => void;
  onGridSizeChange: (gridSize: number) => void;
  onSnapToGridChange: (snapToGrid: boolean) => void;
};

export function CustomizeReportToolsDialog({
  gridSize,
  isOpen,
  onClose,
  onGridSizeChange,
  onSnapToGridChange,
  snapToGrid,
}: CustomizeReportToolsDialogProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" onClick={onClose}>
      <div
        className="w-full max-w-sm rounded-md border border-slate-200 bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 p-4">
          <div>
            <p className="text-sm font-bold text-slate-900">Grid settings</p>
            <p className="mt-1 text-xs text-slate-500">The grid helps you line items up neatly. It does not print.</p>
          </div>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            onClick={onClose}
            title="Close"
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-semibold text-slate-800">Snap to grid</span>
              <span className="block text-xs text-slate-500">Show the grid and line items up to it while dragging.</span>
            </span>
            <input
              checked={snapToGrid}
              className="h-5 w-5 accent-orange-500"
              onChange={(event) => onSnapToGridChange(event.target.checked)}
              type="checkbox"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold uppercase text-slate-500">Grid size (points)</span>
            <input
              className={InspectorNumberInputClassName}
              min={1}
              onChange={(event) => onGridSizeChange(clamp(Number(event.target.value), 1, 100))}
              type="number"
              value={gridSize}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
