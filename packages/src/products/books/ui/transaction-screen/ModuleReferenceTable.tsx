import { Eye, MoreVertical, Trash2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export type ModuleReferenceRow = {
  moduleRefNo: string;
  displayRefNo?: string;
  /** Opens in a new tab, so the current form is not left. */
  href?: string;
  otherRefNo?: string;
  sourceModule?: string;
  amount?: string;
  referenceDate?: string;
  /** For a source shown on the same page, such as a drawer. Use `href` for another document. */
  onView?: () => void;
  /** Optional discard action shown beside View, e.g. deleting a linked draft document. */
  onDiscard?: () => void;
  discardLabel?: string;
};

type ModuleReferenceTableProps = {
  rows: ModuleReferenceRow[];
  number?: number | string;
  title?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  matchDataEntrySizing?: boolean;
  rowNumberColumnWidth?: number;
  showAmount?: boolean;
  emptyMessage?: string;
  emptyState?: ReactNode;
  maxVisibleRows?: number;
  /**
   * "referenceType": Reference Type | Reference No. | Reference Date | View, full width, no row grip
   * (Delivery Receipt reference UI). Default keeps the existing Module Ref No. first layout.
   */
  layout?: "default" | "referenceType";
};

const columns = [
  { id: "moduleRefNo", label: "Module Ref No.", className: "min-w-[12rem]" },
  { id: "sourceModule", label: "Source Module", className: "min-w-[12rem]" },
  { id: "referenceDate", label: "Reference Date", className: "min-w-[10rem]" },
  { id: "view", label: "View", className: "min-w-[6rem]" },
] as const;

const referenceTypeColumns = [
  { id: "sourceModule", label: "Reference Type", className: "w-[30%]" },
  { id: "moduleRefNo", label: "Reference No.", className: "w-[28%]" },
  { id: "referenceDate", label: "Reference Date", className: "w-[24%]" },
  { id: "view", label: "View", className: "w-[18%] text-center" },
] as const;

export function ModuleReferenceTable({
  rows,
  number = 3,
  title = "Reference Information",
  collapsible = false,
  defaultCollapsed = false,
  matchDataEntrySizing = false,
  rowNumberColumnWidth = 64,
  showAmount = false,
  emptyMessage = "No linked references",
  emptyState,
  maxVisibleRows,
  layout = "default",
}: ModuleReferenceTableProps) {
  const isReferenceTypeLayout = layout === "referenceType";
  const visibleColumns: ReadonlyArray<{ id: string; label: string; className: string }> = isReferenceTypeLayout
    ? referenceTypeColumns
    : showAmount
      ? [...columns.slice(0, 2), { id: "amount", label: "Amount", className: "w-[12rem] min-w-[12rem] max-w-[12rem]" }, ...columns.slice(2)]
      : columns;
  const rowNumberStyle = { width: rowNumberColumnWidth, minWidth: rowNumberColumnWidth, maxWidth: rowNumberColumnWidth };
  return (
    <TransactionSection number={number} title={title} flush className="overflow-hidden" collapsible={collapsible} defaultCollapsed={defaultCollapsed}>
      <div>
        <div className={maxVisibleRows && rows.length > maxVisibleRows ? "max-h-48 overflow-auto" : "overflow-x-auto"}>
          <table className={`${matchDataEntrySizing || isReferenceTypeLayout ? "w-full" : "w-max min-w-full"} table-fixed border-separate border-spacing-0 text-left text-sm text-darknavy`}>
            <thead>
              <tr className="bg-skyblue/14 text-sm font-semibold text-darknavy">
                <th
                  className="sticky left-0 top-0 z-50 border border-skyblue/20 bg-skyblue/14 px-2 py-0 text-center text-darknavy shadow-sm"
                  style={{ ...rowNumberStyle, backgroundColor: "color-mix(in srgb, var(--skyblue) 14%, var(--offwhite))" }}
                >
                  No.
                </th>
                {visibleColumns.map((column) => (
                  <th
                    key={column.id}
                    className={`${column.className} sticky top-0 z-40 border border-skyblue/20 bg-skyblue/14 px-3 py-0 text-darknavy shadow-sm`}
                    style={{ backgroundColor: "color-mix(in srgb, var(--skyblue) 14%, var(--offwhite))" }}
                  >
                    <div className={`relative flex min-h-8 w-full items-center gap-1.5 ${column.id === "view" && isReferenceTypeLayout ? "justify-center" : ""}`}>
                      <span className="min-w-0 flex-1 truncate">{column.label}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="[&>tr:last-child>td]:border-b-0">
              {rows.length ? (
                rows.map((row, index) => {
                  const viewHref = getViewOnlyHref(row.href);
                  const refNoCell = (
                    <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center px-3">
                        {viewHref ? (
                          <Link href={viewHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-skyblue hover:text-darknavy hover:underline">
                            {row.displayRefNo || row.moduleRefNo}
                          </Link>
                        ) : (
                          row.displayRefNo || row.moduleRefNo
                        )}
                      </div>
                    </td>
                  );
                  const sourceModuleCell = (
                    <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center px-3">{row.sourceModule || "-"}</div>
                    </td>
                  );

                  return (
                  <tr key={`${row.moduleRefNo}-${index}`} className="bg-white">
                    <td style={rowNumberStyle} className="app-theme-field-readonly sticky left-0 z-40 border px-2 py-0 text-center text-xs font-semibold shadow-[6px_0_12px_rgba(33,39,56,0.08)]">
                      {isReferenceTypeLayout ? null : (
                        <MoreVertical className="absolute left-1.5 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/30" aria-hidden="true" />
                      )}
                      <span className={rowNumberColumnWidth < 64 ? "pl-2" : undefined}>{index + 1}</span>
                    </td>
                    {isReferenceTypeLayout ? sourceModuleCell : refNoCell}
                    {isReferenceTypeLayout ? refNoCell : sourceModuleCell}
                    {showAmount ? <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center justify-end px-3 tabular-nums">{row.amount || "-"}</div>
                    </td> : null}
                    <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center px-3">{row.referenceDate || "-"}</div>
                    </td>
                    <td className="app-theme-field border p-0 align-middle">
                      <div className={`flex h-8 items-center px-3 ${isReferenceTypeLayout ? "justify-center" : ""}`}>
                        {viewHref ? (
                          <Link href={viewHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold !text-skyblue hover:!text-darknavy hover:underline">
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </Link>
                        ) : row.onView ? (
                          <button
                            type="button"
                            onClick={row.onView}
                            className="inline-flex items-center gap-1 font-semibold !text-skyblue hover:!text-darknavy hover:underline"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            View
                          </button>
                        ) : (
                          "-"
                        )}
                        {row.onDiscard ? (
                          <button
                            type="button"
                            onClick={row.onDiscard}
                            className="ml-3 inline-flex items-center gap-1 font-semibold !text-red-600 hover:!text-red-800 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {row.discardLabel ?? "Discard"}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                  );
                })
              ) : (
                <tr>
                  <td style={rowNumberStyle} className="app-theme-field-readonly sticky left-0 z-40 border p-0 text-center text-xs font-semibold shadow-[6px_0_12px_rgba(33,39,56,0.08)]">
                    <div className="flex h-8 items-center justify-center px-2">—</div>
                  </td>
                  <td colSpan={visibleColumns.length} className="app-theme-field border p-0 text-center text-sm text-darknavy/45">
                    <div className="flex h-8 items-center justify-center px-3">
                      {emptyState ?? emptyMessage}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </TransactionSection>
  );
}

function getViewOnlyHref(href?: string) {
  return href?.replace(/\/edit(?=\/|[?#]|$)/, "/view");
}
