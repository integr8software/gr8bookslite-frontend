import { ChevronDown, Eye, EyeOff, Image as ImageIcon, Lock, Minus, PanelLeftClose, PanelLeftOpen, Search, Table2, Type, X } from "lucide-react";
import { type MouseEvent, type ReactNode, useMemo, useState } from "react";
import type { SelectedElementKey } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportDesignerTypes";
import type {
  CustomizeReportField,
  CustomizeReportLine,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { getSelectedElementKey } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/utils/CustomizeReportDesignerUtils";

type ElementVisibilityFilter = "all" | "visible" | "hidden";

const ElementVisibilityFilters: { label: string; value: ElementVisibilityFilter }[] = [
  { label: "All", value: "all" },
  { label: "Shown", value: "visible" },
  { label: "Hidden", value: "hidden" },
];

type CustomizeReportElementsPanelProps = {
  fields: CustomizeReportField[];
  isOpen: boolean;
  isTableSelected: boolean;
  lines: CustomizeReportLine[];
  selectedElementSet: Set<SelectedElementKey>;
  onElementSelect: (event: MouseEvent<HTMLElement>, type: "field" | "line", id: string) => void;
  onOpenChange: (isOpen: boolean) => void;
  onTableSelect: () => void;
  onToggleFieldVisibility: (fieldId: string) => void;
  onToggleLineVisibility: (lineId: string) => void;
};

function matchesFilter(item: { label: string; visible: boolean }, search: string, filter: ElementVisibilityFilter) {
  if (filter === "visible" && !item.visible) {
    return false;
  }

  if (filter === "hidden" && item.visible) {
    return false;
  }

  return !search || item.label.toLowerCase().includes(search);
}

export function CustomizeReportElementsPanel({
  fields,
  isOpen,
  isTableSelected,
  lines,
  onElementSelect,
  onOpenChange,
  onTableSelect,
  onToggleFieldVisibility,
  onToggleLineVisibility,
  selectedElementSet,
}: CustomizeReportElementsPanelProps) {
  const [searchText, setSearchText] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<ElementVisibilityFilter>("all");
  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredFields = useMemo(
    () => fields.filter((field) => matchesFilter(field, normalizedSearch, visibilityFilter)),
    [fields, normalizedSearch, visibilityFilter],
  );
  const filteredLines = useMemo(
    () => lines.filter((line) => matchesFilter(line, normalizedSearch, visibilityFilter)),
    [lines, normalizedSearch, visibilityFilter],
  );
  const hiddenCount = fields.filter((field) => !field.visible).length + lines.filter((line) => !line.visible).length;
  const totalCount = fields.length + lines.length;
  const filterCounts: Record<ElementVisibilityFilter, number> = {
    all: totalCount,
    hidden: hiddenCount,
    visible: totalCount - hiddenCount,
  };
  const showTableRow = visibilityFilter !== "hidden" && (!normalizedSearch || "items table".includes(normalizedSearch));
  const hasResults = showTableRow || filteredFields.length > 0 || filteredLines.length > 0;

  if (!isOpen) {
    return (
      <aside className="flex items-start justify-center rounded-md border border-slate-200 bg-white p-2 shadow-sm">
        <button
          className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition hover:border-orange-300 hover:text-orange-600"
          onClick={() => onOpenChange(true)}
          title="Show item list"
          type="button"
        >
          <PanelLeftOpen className="h-4 w-4" />
          <span className="sr-only">Show item list</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex h-[calc(100vh-12rem)] min-h-[32rem] flex-col rounded-md border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-slate-800">Items on the page</p>
            <p className="text-[11px] text-slate-500">Click to select. Eye icon shows or hides.</p>
          </div>
          <button
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-orange-600"
            onClick={() => onOpenChange(false)}
            title="Hide item list"
            type="button"
          >
            <PanelLeftClose className="h-4 w-4" />
            <span className="sr-only">Hide item list</span>
          </button>
        </div>

        <label className="relative block">
          <span className="sr-only">Search items</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            className="h-8 w-full rounded-md border border-slate-200 bg-white pl-8 pr-7 text-xs text-slate-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search items..."
            type="text"
            value={searchText}
          />
          {searchText ? (
            <button
              className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:text-slate-700"
              onClick={() => setSearchText("")}
              title="Clear search"
              type="button"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </label>

        <div className="mt-2 grid grid-cols-3 gap-1 rounded-md bg-slate-100 p-0.5">
          {ElementVisibilityFilters.map((filter) => (
            <button
              aria-pressed={visibilityFilter === filter.value}
              className={`h-7 rounded text-[11px] font-semibold transition ${
                visibilityFilter === filter.value ? "bg-white text-orange-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
              }`}
              key={filter.value}
              onClick={() => setVisibilityFilter(filter.value)}
              type="button"
            >
              {filter.label} ({filterCounts[filter.value]})
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {!hasResults ? (
          <p className="rounded-md border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            No items match your search.
          </p>
        ) : null}

        {showTableRow ? (
          <ElementSection count={1} title="Table">
            <button
              className={`flex w-full items-center gap-2 rounded-md border px-2.5 py-2 text-left text-xs font-semibold transition ${
                isTableSelected
                  ? "border-orange-300 bg-orange-50 text-orange-700"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
              onClick={onTableSelect}
              type="button"
            >
              <Table2 className="h-4 w-4 shrink-0 text-slate-400" />
              Items Table
            </button>
          </ElementSection>
        ) : null}

        {filteredFields.length > 0 ? (
          <ElementSection count={filteredFields.length} title="Text & Images">
            {filteredFields.map((field) => (
              <ElementRow
                icon={field.type === "image" ? ImageIcon : Type}
                isLocked={Boolean(field.locked)}
                isSelected={selectedElementSet.has(getSelectedElementKey("field", field.id))}
                isVisible={field.visible}
                key={field.id}
                label={field.label}
                onSelect={(event) => onElementSelect(event, "field", field.id)}
                onToggleVisibility={() => onToggleFieldVisibility(field.id)}
              />
            ))}
          </ElementSection>
        ) : null}

        {filteredLines.length > 0 ? (
          <ElementSection count={filteredLines.length} defaultOpen={Boolean(normalizedSearch)} title="Lines">
            {filteredLines.map((line) => (
              <ElementRow
                icon={Minus}
                isLocked={Boolean(line.locked)}
                isSelected={selectedElementSet.has(getSelectedElementKey("line", line.id))}
                isVisible={line.visible}
                key={line.id}
                label={line.label}
                onSelect={(event) => onElementSelect(event, "line", line.id)}
                onToggleVisibility={() => onToggleLineVisibility(line.id)}
              />
            ))}
          </ElementSection>
        ) : null}
      </div>
    </aside>
  );
}

function ElementSection({
  children,
  count,
  defaultOpen = true,
  title,
}: {
  children: ReactNode;
  count: number;
  defaultOpen?: boolean;
  title: string;
}) {
  return (
    <details className="group mb-3" open={defaultOpen}>
      <summary className="mb-1.5 flex cursor-pointer list-none items-center gap-1 text-[11px] font-bold uppercase text-slate-500 hover:text-slate-800">
        <ChevronDown className="h-3.5 w-3.5 -rotate-90 transition group-open:rotate-0" />
        {title}
        <span className="ml-auto rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-500">{count}</span>
      </summary>
      <div className="space-y-1">{children}</div>
    </details>
  );
}

function ElementRow({
  icon: Icon,
  isLocked,
  isSelected,
  isVisible,
  label,
  onSelect,
  onToggleVisibility,
}: {
  icon: typeof Type;
  isLocked: boolean;
  isSelected: boolean;
  isVisible: boolean;
  label: string;
  onSelect: (event: MouseEvent<HTMLElement>) => void;
  onToggleVisibility: () => void;
}) {
  const visibilityLabel = isVisible ? `Hide ${label}` : `Show ${label}`;

  return (
    <div
      className={`flex w-full items-center overflow-hidden rounded-md border text-xs transition ${
        isSelected
          ? "border-orange-300 bg-orange-50 text-orange-700"
          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
      }`}
    >
      <button
        className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-left font-semibold"
        onClick={onSelect}
        title={label}
        type="button"
      >
        <Icon className={`h-4 w-4 shrink-0 ${isSelected ? "text-orange-500" : "text-slate-400"}`} />
        <span className={`block truncate ${isVisible ? "" : "text-slate-400 line-through"}`}>{label}</span>
        {isLocked ? <Lock className="h-3 w-3 shrink-0 text-slate-400" /> : null}
      </button>
      <button
        className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400 transition hover:bg-slate-100 hover:text-orange-600"
        onClick={onToggleVisibility}
        title={visibilityLabel}
        type="button"
      >
        {isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        <span className="sr-only">{visibilityLabel}</span>
      </button>
    </div>
  );
}
