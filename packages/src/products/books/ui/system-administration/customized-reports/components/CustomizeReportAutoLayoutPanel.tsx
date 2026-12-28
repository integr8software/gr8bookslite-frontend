import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  MoveHorizontal,
  MoveVertical,
  RefreshCcw,
  StretchHorizontal,
  StretchVertical,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import type {
  GroupAutoLayoutAlign,
  GroupAutoLayoutDirection,
  GroupAutoLayoutSettings,
  GroupAutoLayoutState,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportDesignerTypes";

const SegmentClassName =
  "flex h-8 flex-1 items-center justify-center gap-1 rounded text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

const DirectionOptions: { direction: GroupAutoLayoutDirection; hint: string; icon: typeof ArrowDown; label: string; reverse: boolean }[] = [
  { direction: "vertical", hint: "top to bottom", icon: ArrowDown, label: "Column", reverse: false },
  { direction: "vertical", hint: "bottom to top", icon: ArrowUp, label: "Column reverse", reverse: true },
  { direction: "horizontal", hint: "left to right", icon: ArrowRight, label: "Row", reverse: false },
  { direction: "horizontal", hint: "right to left", icon: ArrowLeft, label: "Row reverse", reverse: true },
];

type CustomizeReportAutoLayoutPanelProps = {
  autoLayout: GroupAutoLayoutState;
  onApply: (settings: GroupAutoLayoutSettings) => void;
};

/** Figma-style auto layout for the selected group: direction, gap, alignment, and padding. Changes apply immediately. */
export function CustomizeReportAutoLayoutPanel({ autoLayout, onApply }: CustomizeReportAutoLayoutPanelProps) {
  const [settings, setSettings] = useState<GroupAutoLayoutSettings>(autoLayout.settings);
  const isVertical = settings.direction === "vertical";
  const activeDirection =
    DirectionOptions.find((option) => option.direction === settings.direction && option.reverse === settings.reverse) ??
    DirectionOptions[0];
  const hasFrame = autoLayout.frameId !== null;
  const isDisabled = autoLayout.hasLockedItems;
  const alignOptions: { icon: typeof AlignStartVertical; label: string; value: GroupAutoLayoutAlign }[] = isVertical
    ? [
        { icon: AlignStartVertical, label: "Left", value: "start" },
        { icon: AlignCenterVertical, label: "Center", value: "center" },
        { icon: AlignEndVertical, label: "Right", value: "end" },
        { icon: StretchHorizontal, label: "Fill: stretch items to the page margin", value: "stretch" },
      ]
    : [
        { icon: AlignStartHorizontal, label: "Top", value: "start" },
        { icon: AlignCenterHorizontal, label: "Middle", value: "center" },
        { icon: AlignEndHorizontal, label: "Bottom", value: "end" },
        { icon: StretchVertical, label: "Fill: last item grows to the page margin", value: "stretch" },
      ];

  function updateSettings(patch: Partial<GroupAutoLayoutSettings>) {
    const nextSettings = { ...settings, ...patch };
    setSettings(nextSettings);
    onApply(nextSettings);
  }

  return (
    <div className="mb-4 rounded-md border border-orange-200 bg-orange-50/40 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase text-slate-500">Auto layout</p>
        <button
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 transition hover:text-orange-600 disabled:opacity-50"
          disabled={isDisabled}
          onClick={() => onApply(settings)}
          title="Arrange the items again, for example after resizing one"
          type="button"
        >
          <RefreshCcw className="h-3 w-3" />
          Re-apply
        </button>
      </div>

      {isDisabled ? (
        <p className="mb-2 rounded border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] text-amber-800">
          Some of these items are locked. Unlock them to use auto layout.
        </p>
      ) : null}

      <AutoLayoutRow label="Direction">
        <div className="flex gap-1 rounded-md bg-white p-0.5 ring-1 ring-slate-200">
          {DirectionOptions.map((option) => (
            <SegmentButton
              isActive={settings.direction === option.direction && settings.reverse === option.reverse}
              isDisabled={isDisabled}
              key={option.label}
              label={`${option.label}: ${option.hint}`}
              onClick={() => updateSettings({ direction: option.direction, reverse: option.reverse })}
            >
              <option.icon className="h-3.5 w-3.5" />
              <span className="sr-only">{option.label}</span>
            </SegmentButton>
          ))}
        </div>
        <p className="mt-1 text-[11px] text-slate-500">{activeDirection.label}: {activeDirection.hint}</p>
      </AutoLayoutRow>

      <AutoLayoutRow label="Align">
        <div className="flex gap-1 rounded-md bg-white p-0.5 ring-1 ring-slate-200">
          {alignOptions.map((option) => (
            <SegmentButton
              isActive={settings.align === option.value}
              isDisabled={isDisabled}
              key={option.value}
              label={option.label}
              onClick={() => updateSettings({ align: option.value })}
            >
              <option.icon className="h-3.5 w-3.5" />
              <span className="sr-only">{option.label}</span>
            </SegmentButton>
          ))}
        </div>
      </AutoLayoutRow>

      <div className="grid grid-cols-3 gap-2">
        <AutoLayoutNumberInput
          icon={isVertical ? MoveVertical : MoveHorizontal}
          isDisabled={isDisabled}
          label="Gap"
          onChange={(gap) => updateSettings({ gap })}
          title="Space between items"
          value={settings.gap}
        />
        <AutoLayoutNumberInput
          icon={MoveHorizontal}
          isDisabled={isDisabled || !hasFrame}
          label="Pad X"
          onChange={(value) => updateSettings({ padding: { ...settings.padding, left: value, right: value } })}
          title="Left and right padding inside the frame"
          value={settings.padding.left}
        />
        <AutoLayoutNumberInput
          icon={MoveVertical}
          isDisabled={isDisabled || !hasFrame}
          label="Pad Y"
          onChange={(value) => updateSettings({ padding: { ...settings.padding, top: value, bottom: value } })}
          title="Top and bottom padding inside the frame"
          value={settings.padding.top}
        />
      </div>

      <p className="mt-2 text-[11px] text-slate-500">
        {hasFrame
          ? `Frame: ${autoLayout.frameLabel}. It resizes to fit the items plus padding.`
          : "Padding needs a frame: group a background box that surrounds the items."}
      </p>
    </div>
  );
}

function AutoLayoutRow({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="mb-2">
      <p className="mb-1 text-[11px] font-semibold text-slate-500">{label}</p>
      {children}
    </div>
  );
}

function SegmentButton({
  children,
  isActive,
  isDisabled,
  label,
  onClick,
}: {
  children: ReactNode;
  isActive: boolean;
  isDisabled: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={isActive}
      className={`${SegmentClassName} ${isActive ? "bg-orange-500 text-white shadow-sm" : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"}`}
      disabled={isDisabled}
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}

function AutoLayoutNumberInput({
  icon: Icon,
  isDisabled,
  label,
  onChange,
  title,
  value,
}: {
  icon: typeof MoveVertical;
  isDisabled: boolean;
  label: string;
  onChange: (value: number) => void;
  title: string;
  value: number;
}) {
  return (
    <label className="block" title={title}>
      <span className="mb-1 block text-[11px] font-semibold text-slate-500">{label}</span>
      <span
        className={`flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 ${
          isDisabled ? "opacity-50" : ""
        }`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <input
          className="w-full min-w-0 bg-transparent text-xs text-slate-700 outline-none disabled:cursor-not-allowed"
          disabled={isDisabled}
          min={0}
          onChange={(event) => onChange(Math.max(0, Number(event.target.value) || 0))}
          type="number"
          value={value}
        />
      </span>
    </label>
  );
}
