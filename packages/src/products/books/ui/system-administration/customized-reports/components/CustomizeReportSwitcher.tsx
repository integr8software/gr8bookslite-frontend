import { Check, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CustomizeReportModuleCategories } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/constants/CustomizeReportDesignerConstants";
import { CustomizeReportModuleOptions } from "@gr8books/frontend/products/books/data/system-administration/customized-reports/CustomizeReportData";
import type { CustomizeReportModuleOption } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";

type CustomizeReportSwitcherProps = {
  selectedReport: CustomizeReportModuleOption;
  selectedReportId: string;
  onSelectedReportIdChange: (reportId: string) => void;
};

/** The page title doubles as the report picker: click it to search and switch reports. */
export function CustomizeReportSwitcher({ onSelectedReportIdChange, selectedReport, selectedReportId }: CustomizeReportSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const normalizedSearch = searchText.trim().toLowerCase();
  const groupedReports = useMemo(
    () =>
      CustomizeReportModuleCategories.map((category) => ({
        category,
        reports: CustomizeReportModuleOptions.filter(
          (report) =>
            report.category === category &&
            (!normalizedSearch ||
              report.label.toLowerCase().includes(normalizedSearch) ||
              report.moduleCode.toLowerCase().includes(normalizedSearch)),
        ),
      })).filter((group) => group.reports.length > 0),
    [normalizedSearch],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    searchInputRef.current?.focus();
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function selectReport(reportId: string) {
    setIsOpen(false);
    setSearchText("");
    onSelectedReportIdChange(reportId);
  }

  return (
    <div className="relative inline-block max-w-full" ref={containerRef}>
      <button
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="group inline-flex max-w-full items-center gap-1.5 rounded-md text-left transition hover:text-orange-600"
        onClick={() => setIsOpen((currentValue) => !currentValue)}
        title="Switch report"
        type="button"
      >
        <span className="truncate">{selectedReport.label} Report</span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-slate-400 transition group-hover:text-orange-600 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen ? (
        <div className="absolute left-0 top-full z-[120] mt-2 w-80 overflow-hidden rounded-md border border-slate-200 bg-white text-sm font-normal text-slate-700 shadow-lg">
          <div className="border-b border-slate-100 p-2">
            <label className="relative block">
              <span className="sr-only">Search reports</span>
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                className="h-8 w-full rounded-md border border-slate-200 bg-white pl-8 pr-7 text-xs text-slate-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search reports or codes..."
                ref={searchInputRef}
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
          </div>

          <div className="max-h-80 overflow-y-auto py-1" role="listbox">
            {groupedReports.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-slate-500">No reports match your search.</p>
            ) : null}
            {groupedReports.map((group) => (
              <div className="py-1" key={group.category}>
                <p className="px-3 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">{group.category}</p>
                {group.reports.map((report) => {
                  const isSelected = report.id === selectedReportId;

                  return (
                    <button
                      aria-selected={isSelected}
                      className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs transition ${
                        isSelected ? "bg-orange-50 font-semibold text-orange-700" : "text-slate-700 hover:bg-slate-50"
                      }`}
                      key={report.id}
                      onClick={() => selectReport(report.id)}
                      role="option"
                      type="button"
                    >
                      <span className="flex-1 truncate">{report.label}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          isSelected ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {report.moduleCode}
                      </span>
                      {isSelected ? <Check className="h-3.5 w-3.5 shrink-0 text-orange-600" /> : <span className="w-3.5" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
