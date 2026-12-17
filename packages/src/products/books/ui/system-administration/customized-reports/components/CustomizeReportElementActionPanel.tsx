import { Copy, Eye, EyeOff, Layers, Lock, Trash2, Unlock } from "lucide-react";

type LayerAction = "backward" | "forward" | "back" | "front";

const LayerActionOptions: { label: string; value: LayerAction }[] = [
  { label: "Bring to front", value: "front" },
  { label: "Bring forward", value: "forward" },
  { label: "Send backward", value: "backward" },
  { label: "Send to back", value: "back" },
];

const ActionButtonClassName =
  "flex h-14 flex-col items-center justify-center gap-1 rounded-md border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 shadow-sm transition hover:border-orange-300 hover:text-orange-600";

export function CustomizeReportElementActionPanel({
  isLocked,
  isVisible,
  onDelete,
  onDuplicate,
  onLayer,
  onToggleLock,
  onToggleVisible,
}: {
  isLocked: boolean;
  isVisible: boolean;
  onDelete: () => void;
  onDuplicate: () => void;
  onLayer: (action: LayerAction) => void;
  onToggleLock: () => void;
  onToggleVisible: () => void;
}) {
  return (
    <div className="mb-4 space-y-2">
      {isLocked ? (
        <div className="flex items-center justify-between gap-2 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-800">
          <span>This item is locked. Unlock it to move or edit.</span>
          <button
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-amber-300 bg-white px-2 font-semibold text-amber-800 hover:bg-amber-100"
            onClick={onToggleLock}
            type="button"
          >
            <Unlock className="h-3.5 w-3.5" />
            Unlock
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-4 gap-1.5">
        <button className={ActionButtonClassName} onClick={onDuplicate} title="Make a copy of this item" type="button">
          <Copy className="h-4 w-4" />
          Duplicate
        </button>
        <button
          className={ActionButtonClassName}
          onClick={onToggleLock}
          title={isLocked ? "Allow moving and editing" : "Prevent accidental moving or editing"}
          type="button"
        >
          {isLocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          {isLocked ? "Unlock" : "Lock"}
        </button>
        <button
          className={ActionButtonClassName}
          onClick={onToggleVisible}
          title={isVisible ? "Hide this item from the printed report" : "Show this item on the printed report"}
          type="button"
        >
          {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {isVisible ? "Hide" : "Show"}
        </button>
        <button
          className="flex h-14 flex-col items-center justify-center gap-1 rounded-md border border-red-200 bg-white text-[11px] font-semibold text-red-600 shadow-sm transition hover:border-red-300 hover:bg-red-50"
          onClick={onDelete}
          title="Remove this item"
          type="button"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      </div>

      <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 shadow-sm">
        <Layers className="h-4 w-4 shrink-0 text-slate-400" />
        <span className="sr-only">Arrange</span>
        <select
          className="h-8 w-full bg-transparent text-xs font-semibold text-slate-700 outline-none"
          onChange={(event) => {
            const action = event.target.value as LayerAction | "";
            if (action) {
              onLayer(action);
            }
          }}
          title="Change which item sits on top when items overlap"
          value=""
        >
          <option value="">Arrange (when items overlap)...</option>
          {LayerActionOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
