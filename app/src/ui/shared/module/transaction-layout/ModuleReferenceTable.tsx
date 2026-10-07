import { Eye, MoreVertical } from "lucide-react";
import Link from "next/link";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export type ModuleReferenceRow = {
  moduleRefNo: string;
  displayRefNo?: string;
  href?: string;
  otherRefNo?: string;
  sourceModule?: string;
  referenceDate?: string;
  onView?: () => void;
};

type ModuleReferenceTableProps = {
  rows: ModuleReferenceRow[];
  number?: number | string;
  title?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  matchDataEntrySizing?: boolean;
};

const columns = [
  { id: "moduleRefNo", label: "Module Ref No.", className: "min-w-[12rem]" },
  { id: "otherRefNo", label: "Other Ref No.", className: "min-w-[10rem]" },
  { id: "sourceModule", label: "Source Module", className: "min-w-[12rem]" },
  { id: "referenceDate", label: "Reference Date", className: "min-w-[10rem]" },
  { id: "view", label: "View", className: "min-w-[6rem]" },
] as const;

export function ModuleReferenceTable({
  rows,
  number = 3,
  title = "Reference Information",
  collapsible = false,
  defaultCollapsed = false,
  matchDataEntrySizing = false,
}: ModuleReferenceTableProps) {
  return (
    <ModuleSection number={number} title={title} flush collapsible={collapsible} defaultCollapsed={defaultCollapsed}>
      <div>
        <div className="overflow-x-auto">
          <table className={`${matchDataEntrySizing ? "w-full" : "w-max min-w-full"} table-fixed border-separate border-spacing-0 text-left text-sm text-darknavy`}>
            <thead>
              <tr className="bg-skyblue/14 text-sm font-semibold text-darknavy">
                <th
                  className="sticky left-0 top-0 z-50 w-[4rem] min-w-[4rem] max-w-[4rem] border border-skyblue/20 bg-skyblue/14 px-2 py-0 text-center text-darknavy shadow-sm"
                  style={{ backgroundColor: "color-mix(in srgb, var(--skyblue) 14%, var(--offwhite))" }}
                >
                  No.
                </th>
                {columns.map((column) => (
                  <th
                    key={column.id}
                    className={`${column.className} sticky top-0 z-40 border border-skyblue/20 bg-skyblue/14 px-3 py-0 text-darknavy shadow-sm`}
                    style={{ backgroundColor: "color-mix(in srgb, var(--skyblue) 14%, var(--offwhite))" }}
                  >
                    <div className="relative flex min-h-8 w-full items-center gap-1.5">
                      <span className="min-w-0 flex-1 truncate">{column.label}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((row, index) => (
                  <tr key={`${row.moduleRefNo}-${index}`} className="bg-white">
                    <td className="app-theme-field-readonly sticky left-0 z-40 w-[4rem] min-w-[4rem] max-w-[4rem] border px-2 py-0 text-center text-xs font-semibold shadow-[6px_0_12px_rgba(33,39,56,0.08)]">
                      <MoreVertical className="absolute left-1.5 top-1/2 h-4 w-4 -translate-y-1/2 text-darknavy/30" aria-hidden="true" />
                      {index + 1}
                    </td>
                    <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center px-3">
                        {row.href ? (
                          <Link href={row.href} className="font-semibold text-skyblue hover:text-darknavy hover:underline">
                            {row.displayRefNo || row.moduleRefNo}
                          </Link>
                        ) : (
                          row.displayRefNo || row.moduleRefNo
                        )}
                      </div>
                    </td>
                    <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center px-3">{row.otherRefNo || "-"}</div>
                    </td>
                    <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center px-3">{row.sourceModule || "-"}</div>
                    </td>
                    <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center px-3">{row.referenceDate || "-"}</div>
                    </td>
                    <td className="app-theme-field border p-0 align-middle">
                      <div className="flex h-8 items-center px-3">
                        {row.href ? (
                          <Link href={row.href} className="inline-flex items-center gap-1 font-semibold !text-skyblue hover:!text-darknavy hover:underline">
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
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="app-theme-field-readonly sticky left-0 z-40 w-[4rem] min-w-[4rem] max-w-[4rem] border p-0 text-center text-xs font-semibold shadow-[6px_0_12px_rgba(33,39,56,0.08)]">
                    <div className="flex h-8 items-center justify-center px-2">—</div>
                  </td>
                  <td colSpan={columns.length} className="app-theme-field border p-0 text-center text-sm text-darknavy/45">
                    <div className="flex h-8 items-center justify-center px-3">
                      No linked references
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </ModuleSection>
  );
}
