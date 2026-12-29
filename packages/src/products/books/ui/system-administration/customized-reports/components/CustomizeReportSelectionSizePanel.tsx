import { Link2, Link2Off } from "lucide-react";
import { useState } from "react";

type SelectionBounds = { x: number; y: number; width: number; height: number };

type CustomizeReportSelectionSizePanelProps = {
  bounds: SelectionBounds;
  title: string;
  onChange: (bounds: SelectionBounds) => void;
};

/**
 * Size & position of a group or multi-selection as one box. X/Y move everything; W/H scale every item's
 * position and size (fonts stay the same). Values apply on Enter or when the box loses focus.
 */
export function CustomizeReportSelectionSizePanel({ bounds, onChange, title }: CustomizeReportSelectionSizePanelProps) {
  const [isRatioLocked, setIsRatioLocked] = useState(true);
  const ratio = bounds.height > 0 ? bounds.width / bounds.height : 1;

  function applyWidth(width: number) {
    onChange({ ...bounds, width, height: isRatioLocked ? Math.round(width / ratio) : bounds.height });
  }

  function applyHeight(height: number) {
    onChange({ ...bounds, height, width: isRatioLocked ? Math.round(height * ratio) : bounds.width });
  }

  return (
    <div className="mb-4 rounded-md border border-slate-200 bg-slate-50 p-3">
      <p className="mb-2 text-xs font-semibold uppercase text-slate-500">{title}</p>
      <div className="grid grid-cols-[1fr_1fr] gap-2">
        <BoundsInput label="X" onCommit={(x) => onChange({ ...bounds, x })} value={bounds.x} />
        <BoundsInput label="Y" onCommit={(y) => onChange({ ...bounds, y })} value={bounds.y} />
        <BoundsInput label="W" min={1} onCommit={applyWidth} value={bounds.width} />
        <BoundsInput label="H" min={1} onCommit={applyHeight} value={bounds.height} />
      </div>
      <button
        aria-pressed={isRatioLocked}
        className={`mt-2 inline-flex items-center gap-1.5 rounded px-1.5 py-1 text-[11px] font-semibold transition ${
          isRatioLocked ? "bg-orange-50 text-orange-600" : "text-slate-500 hover:text-orange-600"
        }`}
        onClick={() => setIsRatioLocked((currentValue) => !currentValue)}
        title="Keep width and height in proportion"
        type="button"
      >
        {isRatioLocked ? <Link2 className="h-3.5 w-3.5" /> : <Link2Off className="h-3.5 w-3.5" />}
        {isRatioLocked ? "Proportions locked" : "Proportions unlocked"}
      </button>
      <p className="mt-1 text-[11px] text-slate-500">Resizing scales every item in the box. Text size stays the same.</p>
    </div>
  );
}

function BoundsInput({
  label,
  min = 0,
  onCommit,
  value,
}: {
  label: string;
  min?: number;
  onCommit: (value: number) => void;
  value: number;
}) {
  const [draftValue, setDraftValue] = useState<string | null>(null);

  function commit() {
    if (draftValue === null) {
      return;
    }

    const nextValue = Math.round(Number(draftValue));
    setDraftValue(null);

    if (Number.isFinite(nextValue) && nextValue >= min && nextValue !== value) {
      onCommit(nextValue);
    }
  }

  return (
    <label className="flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100">
      <span className="w-3 text-[11px] font-bold text-slate-400">{label}</span>
      <input
        aria-label={`Group ${label}`}
        className="w-full min-w-0 bg-transparent text-xs text-slate-700 outline-none"
        min={min}
        onBlur={commit}
        onChange={(event) => setDraftValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.currentTarget.blur();
          } else if (event.key === "Escape") {
            setDraftValue(null);
          }
        }}
        type="number"
        value={draftValue ?? value}
      />
    </label>
  );
}
