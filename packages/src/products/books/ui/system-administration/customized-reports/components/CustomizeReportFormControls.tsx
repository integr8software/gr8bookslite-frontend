import { AlignCenter, AlignLeft, AlignRight, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { InspectorNumberInputClassName } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import type { CustomizeReportAlign } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
export function FieldNumberControl({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: number) => void;
  value: number;
}) {
  return (
    <label className="space-y-1">
      <span className="text-xs font-semibold uppercase text-slate-500">{label}</span>
      <input
        className={InspectorNumberInputClassName}
        min={0}
        onChange={(event) => onChange(Number(event.target.value))}
        type="number"
        value={value}
      />
    </label>
  );
}

export function TextControl({
  label,
  multiline = false,
  onChange,
  value,
}: {
  label: string;
  multiline?: boolean;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <label className="space-y-1">
      <span className="text-xs font-semibold uppercase text-slate-500">{label}</span>
      {multiline ? (
        <textarea
          className={`${InspectorNumberInputClassName} min-h-20 resize-y py-2`}
          onChange={(event) => onChange(event.target.value)}
          value={value}
        />
      ) : (
        <input
          className={InspectorNumberInputClassName}
          onChange={(event) => onChange(event.target.value)}
          type="text"
          value={value}
        />
      )}
    </label>
  );
}

export function AlignButton({
  align,
  currentAlign,
  onClick,
}: {
  align: CustomizeReportAlign;
  currentAlign: CustomizeReportAlign;
  onClick: () => void;
}) {
  const Icon = align === "left" ? AlignLeft : align === "center" ? AlignCenter : AlignRight;

  return (
    <button
      className={`flex h-9 items-center justify-center border-r border-slate-200 last:border-r-0 ${
        align === currentAlign
          ? "bg-orange-500 text-white"
          : "bg-white text-slate-600 hover:bg-slate-50"
      }`}
      onClick={onClick}
      title={`Align ${align}`}
      type="button"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

export function InspectorSection({
  children,
  defaultOpen = true,
  hint,
  title,
}: {
  children: ReactNode;
  defaultOpen?: boolean;
  hint?: string;
  title: string;
}) {
  return (
    <details className="group border-t border-slate-100 py-3" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-700 hover:text-orange-600">
        <ChevronDown className="h-3.5 w-3.5 -rotate-90 text-slate-400 transition group-open:rotate-0" />
        {title}
        {hint ? <span className="ml-auto text-[10px] font-normal normal-case tracking-normal text-slate-400">{hint}</span> : null}
      </summary>
      <div className="mt-3 space-y-3">{children}</div>
    </details>
  );
}

export function TextStyleToggle({
  isActive,
  label,
  onClick,
  children,
}: {
  children: ReactNode;
  isActive: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={isActive}
      className={`flex h-9 items-center justify-center border-r border-slate-200 last:border-r-0 ${
        isActive ? "bg-orange-500 text-white" : "bg-white text-slate-600 hover:bg-slate-50"
      }`}
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  );
}

export function PlacementCheckbox({
  checked,
  hint,
  label,
  onChange,
}: {
  checked: boolean;
  hint: string;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-2 text-xs font-medium text-slate-700">
      <input
        checked={checked}
        className="mt-0.5"
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span>
        {label}
        <span className="block text-[11px] font-normal text-slate-500">{hint}</span>
      </span>
    </label>
  );
}
