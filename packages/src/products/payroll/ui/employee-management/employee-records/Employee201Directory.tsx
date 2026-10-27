import { Search, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import type { Employee201File } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import { getEffectiveEmployee201Record } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileViewData";

type Props = {
  files: Employee201File[];
  filteredFiles: Employee201File[];
  selectedId: string;
  search: string;
  asOfDate: string;
  onSearchChange: (value: string) => void;
  onSelect: (id: string) => void;
};

const PageSize = 10;

export function Employee201Directory({ files, filteredFiles, selectedId, search, asOfDate, onSearchChange, onSelect }: Props) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(filteredFiles.length / PageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleFiles = filteredFiles.slice((currentPage - 1) * PageSize, currentPage * PageSize);

  useEffect(() => {
    const selectedIndex = filteredFiles.findIndex((file) => file.id === selectedId);
    if (selectedIndex >= 0) setPage(Math.floor(selectedIndex / PageSize) + 1);
  }, [selectedId, search, filteredFiles.length]);

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" aria-labelledby="employee-files-heading">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-darknavy/10 p-4 sm:p-5">
        <div>
          <h2 id="employee-files-heading" className="text-sm font-bold text-darknavy">Employee files</h2>
          <p className="mt-1 text-sm text-darknavy/55">{filteredFiles.length} of {files.length} fictitious records</p>
        </div>
        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Search employee ID or name</span>
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-darknavy/40" aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => { setPage(1); onSearchChange(event.target.value); }}
            placeholder="Search ID or name"
            className="h-10 w-full rounded-md border border-darknavy/15 bg-white pl-9 pr-3 text-sm text-darknavy outline-none placeholder:text-darknavy/40 focus:border-skyblue/60 focus:ring-2 focus:ring-skyblue/15" />
        </label>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
          <thead className="bg-offwhite/70 text-xs font-semibold text-darknavy/60">
            <tr>
              <th scope="col" className="px-5 py-3">Employee</th>
              <th scope="col" className="px-4 py-3">Employee ID</th>
              <th scope="col" className="px-4 py-3">Department</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-5 py-3 text-right">Record</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/10">
            {visibleFiles.map((file) => {
              const master = file.master.values;
              const isSelected = selectedId === file.id;
              const assignment = getEffectiveEmployee201Record(file.records.assignments, asOfDate);
              return (
                <tr key={file.id} className={isSelected ? "bg-skyblue/10" : "hover:bg-offwhite/60"}>
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-offwhite text-darknavy/65"><UserRound className="h-4 w-4" aria-hidden="true" /></span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-darknavy">{master.lastName}, {master.firstName}</span>
                        {file.records.lifecycle.length > 0 ? (
                          <span className="block text-xs text-darknavy/55">
                            {file.records.lifecycle.length} employment history {file.records.lifecycle.length === 1 ? "event" : "events"}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-darknavy/70">{master.employeeId}</td>
                  <td className="px-4 py-3 text-darknavy/70">{assignment?.values.department || "Not assigned"}</td>
                  <td className="px-4 py-3"><span className="inline-flex rounded-md bg-darknavy/5 px-2 py-1 text-xs font-semibold text-darknavy/70">{assignment?.values.employeeStatus || "Not recorded"}</span></td>
                  <td className="px-5 py-3 text-right">
                    <button type="button" onClick={() => onSelect(file.id)} aria-current={isSelected ? "true" : undefined}
                      className="rounded-md px-2 py-1 font-semibold text-darknavy hover:bg-skyblue/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35">
                      {isSelected ? "Selected" : "View file"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!visibleFiles.length ? <p className="px-5 py-8 text-center text-sm text-darknavy/55">No employee files match your search.</p> : null}
      </div>
      {pageCount > 1 ? (
        <div className="flex items-center justify-between border-t border-darknavy/10 px-5 py-3 text-sm text-darknavy/60">
          <span>Page {currentPage} of {pageCount}</span>
          <div className="flex gap-2">
            <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="rounded-md border border-darknavy/10 px-3 py-1.5 hover:bg-offwhite disabled:opacity-40">Previous</button>
            <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-md border border-darknavy/10 px-3 py-1.5 hover:bg-offwhite disabled:opacity-40">Next</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
