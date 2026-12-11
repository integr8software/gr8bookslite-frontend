"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileSpreadsheet, Search } from "lucide-react";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

type Account = { id: string; accountCode: string; accountTitle: string; accountType: string | null; accountGroup: unknown };
type Center = { id: string; code: string; name: string };
type Options = { accounts: Account[]; centers: Center[]; books: string[] };
type Row = {
  date: string;
  referenceType: string;
  referenceNo: string;
  accountCode: string;
  accountTitle: string;
  accountType: string | null;
  particulars: string;
  costCenter: string;
  debit: number;
  credit: number;
};
type Result = { rows: Row[]; lineCount: number; totalDebit: number; totalCredit: number };
type Filters = {
  from: string;
  to: string;
  books: string[];
  reportType: "summary" | "detailed";
  accountIds: string[];
  accountGroups: string[];
  responsibilityCenterId: string;
  sortBy: "date" | "reference" | "accountCode" | "accountTitle";
};

const initialFilters: Filters = {
  from: "",
  to: "",
  books: [],
  reportType: "summary",
  accountIds: [],
  accountGroups: [],
  responsibilityCenterId: "",
  sortBy: "accountCode",
};
const fieldClass =
  "h-10 w-full rounded-md border border-darknavy/15 bg-white px-3 text-sm text-darknavy outline-none focus:border-coralpink focus:ring-2 focus:ring-coralpink/10";
const labelClass = "grid gap-1.5 text-xs font-semibold text-darknavy/70";
const amount = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function accountTypeLabel(value: string | null) {
  if (!value) return "";
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function QueryGeneratorPage() {
  const [options, setOptions] = useState<Options>({ accounts: [], centers: [], books: [] });
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [result, setResult] = useState<Result | null>(null);
  const [appliedFilters, setAppliedFilters] = useState<Filters>(initialFilters);
  const [accountSearch, setAccountSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [optionsError, setOptionsError] = useState("");

  useEffect(() => {
    const today = new Date().toLocaleDateString("en-CA");
    setFilters((current) => ({ ...current, from: `${today.slice(0, 7)}-01`, to: today }));
  }, []);

  useEffect(() => {
    let active = true;
    ApiClient.get<Options>("/api/v1/other-transactions/query-generator/options")
      .then(({ data }) => {
        if (active) setOptions(data);
      })
      .catch((cause: unknown) => {
        if (active) setOptionsError(getApiErrorMessage(cause, "Could not load query options."));
      });
    return () => {
      active = false;
    };
  }, []);

  const matchingAccounts = useMemo(() => {
    const search = accountSearch.trim().toLowerCase();
    return options.accounts.filter((account) => !search || `${account.accountCode} ${account.accountTitle}`.toLowerCase().includes(search));
  }, [accountSearch, options.accounts]);
  const accountGroups = useMemo(
    () =>
      [
        ...new Set(
          options.accounts.flatMap((account) =>
            Array.isArray(account.accountGroup) ? account.accountGroup.filter((group): group is string => typeof group === "string") : [],
          ),
        ),
      ].sort(),
    [options.accounts],
  );

  const setField = <K extends keyof Filters>(key: K, value: Filters[K]) => setFilters((current) => ({ ...current, [key]: value }));

  const selectPeriod = (period: string) => {
    if (period === "custom") return;
    const now = new Date();
    const end = now.toLocaleDateString("en-CA");
    const start = period === "ytd" ? `${end.slice(0, 4)}-01-01` : `${end.slice(0, 7)}-01`;
    setFilters((current) => ({ ...current, from: start, to: end }));
  };

  const generate = async () => {
    setError("");
    setResult(null);
    if (!filters.from || !filters.to || filters.from > filters.to) {
      setError("Enter a valid From and To date range.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await ApiClient.post<Result>("/api/v1/other-transactions/query-generator/generate", filters);
      setResult(data);
      setAppliedFilters({ ...filters });
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Could not generate the query."));
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = () => {
    if (!result) return;
    const detailed = appliedFilters.reportType === "detailed";
    const headers = [
      ...(detailed ? ["Date", "Book", "Reference"] : []),
      "Account Code",
      "Account Title",
      "Account Type",
      ...(detailed ? ["Particulars", "Cost Center"] : []),
      "Debit",
      "Credit",
    ];
    const rows = result.rows.map((row) => [
      ...(detailed ? [row.date, row.referenceType, row.referenceNo] : []),
      row.accountCode,
      row.accountTitle,
      accountTypeLabel(row.accountType),
      ...(detailed ? [row.particulars, row.costCenter] : []),
      row.debit,
      row.credit,
    ]);
    const csv = [headers, ...rows, [...Array(headers.length - 3).fill(""), "Total", result.totalDebit, result.totalCredit]]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `query-generator-${appliedFilters.from}-${appliedFilters.to}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="grid gap-4 pb-8">
      <ModuleHeader
        variant="panel"
        title="Query Generator"
        titleAs="h1"
        description="Build an account query from posted journal entries."
        eyebrow={
          <>
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" /> Other reports
          </>
        }
      />

      <div className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/10 pb-4">
          <div>
            <h2 className="text-sm font-bold text-darknavy">Filters</h2>
            <p className="mt-0.5 text-xs text-darknavy/55">Choose a period, books, accounts, and display options.</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={generate}
              disabled={loading || !!optionsError}
              className="rounded-md bg-darknavy px-4 py-2 text-sm font-semibold text-white hover:bg-darknavy/90 disabled:opacity-50"
            >
              {loading ? "Generating…" : "Generate"}
            </button>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!result || !result.rows.length}
              className="inline-flex items-center gap-2 rounded-md border border-darknavy/15 px-4 py-2 text-sm font-semibold text-darknavy hover:bg-darknavy/5 disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          </div>
        </div>
        {optionsError && (
          <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
            {optionsError}
          </p>
        )}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5">
            <label className={labelClass}>
              Fiscal period
              <select className={fieldClass} defaultValue="mtd" onChange={(event) => selectPeriod(event.target.value)}>
                <option value="mtd">Month to date</option>
                <option value="ytd">Year to date</option>
                <option value="custom">Custom range</option>
              </select>
            </label>
            <label className={labelClass}>
              From
              <input type="date" className={fieldClass} value={filters.from} onChange={(event) => setField("from", event.target.value)} />
            </label>
            <label className={labelClass}>
              To
              <input type="date" className={fieldClass} value={filters.to} onChange={(event) => setField("to", event.target.value)} />
            </label>
          </div>
          <fieldset className="lg:col-span-4">
            <legend className="mb-1.5 text-xs font-semibold text-darknavy/70">Books</legend>
            <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-darknavy/15 px-3 py-2 text-xs text-darknavy">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={!filters.books.length} onChange={() => setField("books", [])} /> All books
              </label>
              {options.books.map((book) => (
                <label key={book} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={filters.books.includes(book)}
                    onChange={() =>
                      setField(
                        "books",
                        filters.books.includes(book) ? filters.books.filter((value) => value !== book) : [...filters.books, book],
                      )
                    }
                  />{" "}
                  {book}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-3">
            <label className={labelClass}>
              Report type
              <select
                className={fieldClass}
                value={filters.reportType}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    reportType: event.target.value as Filters["reportType"],
                    sortBy:
                      event.target.value === "summary" && (current.sortBy === "date" || current.sortBy === "reference")
                        ? "accountCode"
                        : current.sortBy,
                  }))
                }
              >
                <option value="summary">Summary</option>
                <option value="detailed">Detailed</option>
              </select>
            </label>
            <label className={labelClass}>
              Sort by
              <select
                className={fieldClass}
                value={filters.sortBy}
                onChange={(event) => setField("sortBy", event.target.value as Filters["sortBy"])}
              >
                <option value="accountCode">Account code</option>
                <option value="accountTitle">Account title</option>
                {filters.reportType === "detailed" && <option value="date">Transaction date</option>}
                {filters.reportType === "detailed" && <option value="reference">Reference</option>}
              </select>
            </label>
          </div>
          <div className="lg:col-span-8">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-darknavy/70">Accounts</span>
              <span className="text-xs text-darknavy/50">
                {filters.accountIds.length ? `${filters.accountIds.length} selected` : "All accounts"}
              </span>
            </div>
            <div className="rounded-md border border-darknavy/15">
              <div className="flex items-center gap-2 border-b border-darknavy/10 px-3">
                <Search className="h-4 w-4 text-darknavy/45" />
                <input
                  className="h-9 w-full bg-transparent text-sm outline-none"
                  placeholder="Search account code or title"
                  value={accountSearch}
                  onChange={(event) => setAccountSearch(event.target.value)}
                />
              </div>
              <div className="max-h-32 overflow-y-auto p-2 text-xs">
                <label className="flex items-center gap-2 rounded px-1 py-1 font-semibold text-darknavy">
                  <input type="checkbox" checked={!filters.accountIds.length} onChange={() => setField("accountIds", [])} /> All accounts
                </label>
                {matchingAccounts.map((account) => (
                  <label key={account.id} className="flex items-center gap-2 rounded px-1 py-1 text-darknavy hover:bg-darknavy/5">
                    <input
                      type="checkbox"
                      checked={filters.accountIds.includes(account.id)}
                      onChange={() =>
                        setField(
                          "accountIds",
                          filters.accountIds.includes(account.id)
                            ? filters.accountIds.filter((id) => id !== account.id)
                            : [...filters.accountIds, account.id],
                        )
                      }
                    />
                    <span>
                      {account.accountCode} · {account.accountTitle}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <fieldset className="lg:col-span-4">
            <legend className="mb-1.5 text-xs font-semibold text-darknavy/70">Account groups</legend>
            <div className="max-h-32 overflow-y-auto rounded-md border border-darknavy/15 p-2 text-xs text-darknavy">
              <label className="flex items-center gap-2 px-1 py-1 font-semibold">
                <input type="checkbox" checked={!filters.accountGroups.length} onChange={() => setField("accountGroups", [])} /> All groups
              </label>
              {accountGroups.map((group) => (
                <label key={group} className="flex items-center gap-2 px-1 py-1">
                  <input
                    type="checkbox"
                    checked={filters.accountGroups.includes(group)}
                    onChange={() =>
                      setField(
                        "accountGroups",
                        filters.accountGroups.includes(group)
                          ? filters.accountGroups.filter((value) => value !== group)
                          : [...filters.accountGroups, group],
                      )
                    }
                  />{" "}
                  {group}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={`${labelClass} lg:col-span-4`}>
            Cost center
            <select
              className={fieldClass}
              value={filters.responsibilityCenterId}
              onChange={(event) => setField("responsibilityCenterId", event.target.value)}
            >
              <option value="">All cost centers</option>
              {options.centers.map((center) => (
                <option key={center.id} value={center.id}>
                  {center.code} · {center.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-darknavy/10 px-5 py-4">
          <h2 className="text-sm font-bold text-darknavy">Results</h2>
          <span className="text-xs text-darknavy/55">
            {result
              ? `${result.rows.length.toLocaleString()} rows · ${result.lineCount.toLocaleString()} journal lines`
              : "Generate to view results"}
          </span>
        </div>
        {error && (
          <p role="alert" className="m-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {!result || !result.rows.length ? (
          <div className="px-5 py-14 text-center text-sm text-darknavy/55">
            {loading
              ? "Loading posted journal entries…"
              : result
                ? "No posted entries match these filters."
                : "Select your filters and click Generate."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-sm">
              <thead className="bg-darknavy/5 text-left text-xs uppercase tracking-wide text-darknavy/65">
                <tr>
                  {appliedFilters.reportType === "detailed" && (
                    <>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Book</th>
                      <th className="px-4 py-3">Reference</th>
                    </>
                  )}
                  <th className="px-4 py-3">Account Code</th>
                  <th className="px-4 py-3">Account Title</th>
                  <th className="px-4 py-3">Account Type</th>
                  {appliedFilters.reportType === "detailed" && (
                    <>
                      <th className="px-4 py-3">Particulars</th>
                      <th className="px-4 py-3">Cost Center</th>
                    </>
                  )}
                  <th className="px-4 py-3 text-right">Debit</th>
                  <th className="px-4 py-3 text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, index) => (
                  <tr key={`${row.accountCode}-${row.referenceNo}-${index}`} className="border-t border-darknavy/10 text-darknavy">
                    <>
                      {appliedFilters.reportType === "detailed" && (
                        <>
                          <td className="whitespace-nowrap px-4 py-2.5">{row.date}</td>
                          <td className="px-4 py-2.5">{row.referenceType}</td>
                          <td className="px-4 py-2.5">{row.referenceNo}</td>
                        </>
                      )}
                    </>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium">{row.accountCode}</td>
                    <td className="px-4 py-2.5">{row.accountTitle}</td>
                    <td className="px-4 py-2.5">{accountTypeLabel(row.accountType) || "—"}</td>
                    {appliedFilters.reportType === "detailed" && (
                      <>
                        <td className="px-4 py-2.5">{row.particulars || "—"}</td>
                        <td className="px-4 py-2.5">{row.costCenter || "—"}</td>
                      </>
                    )}
                    <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">{amount.format(row.debit)}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">{amount.format(row.credit)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-darknavy/15 bg-darknavy/5 font-bold text-darknavy">
                <tr>
                  <td colSpan={appliedFilters.reportType === "detailed" ? 8 : 3} className="px-4 py-3 text-right">
                    Total
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{amount.format(result.totalDebit)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{amount.format(result.totalCredit)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
